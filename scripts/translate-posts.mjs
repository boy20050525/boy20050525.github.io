// scripts/translate-posts.mjs
// 把 src/content/posts 底下的文章用 AI 翻成其他語言，輸出到 src/content/translations/<語言>/
// 只會翻「新增或內容有變動」的文章（用內容 hash 判斷），所以重複執行幾乎不花錢。
//
// 用法：
//   node scripts/translate-posts.mjs            # 翻譯有變動的文章
//   node scripts/translate-posts.mjs --dry-run  # 只列出會翻哪些，不呼叫 AI
//   node scripts/translate-posts.mjs --force    # 全部重翻
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import matter from "gray-matter";
import { callLLM, hasApiKey, LANG_NAMES } from "./lib/llm.mjs";

// ====== 設定區：依你的專案調整 ======
const SOURCE_DIR = "src/content/posts"; // 原文資料夾
const OUTPUT_DIR = "src/content/translations"; // 譯文輸出資料夾
const CACHE_FILE = "scripts/.translation-cache.json"; // 記錄哪些已翻過（要 commit）
const SOURCE_LANG = "zh_hant"; // 你「預設」寫文章用的語言（文章 frontmatter 的 lang 可個別覆蓋）
const TARGET_LANGS = ["en"]; // 要翻成哪些語言（原文語言會自動排除、預設語言會自動補上）
const FRONTMATTER_FIELDS = ["title", "description"]; // 要翻的 frontmatter 欄位
const CHUNK_SIZE = 20000; // 每次送給 AI 的最大字元數
const PROMPT_VERSION = 1; // 改了翻譯規則想全部重翻時，把數字 +1
// ====================================

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has("--dry-run");
const FORCE = args.has("--force");

// frontmatter 的 lang 可能寫成 en、zh-TW、ja-JP…，統一成本腳本使用的代碼
const LANG_ALIAS = { zh_tw: "zh_hant", zh_hk: "zh_hant", zh_cn: "zh_hans", zh: "zh_hans", en_us: "en", en_gb: "en", ja_jp: "ja" };
function sourceLangOf(data) {
    const raw = String(data.lang ?? "").toLowerCase().replace(/-/g, "_");
    const code = LANG_ALIAS[raw] ?? raw;
    return code in LANG_NAMES ? code : SOURCE_LANG;
}
// 這篇文章要翻成哪些語言：全部目標語言 + 預設語言，扣掉它自己的語言
const targetsFor = (src) => [...new Set([...TARGET_LANGS, SOURCE_LANG])].filter((l) => l !== src);

const toPosix = (p) => p.split(path.sep).join("/");
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 16);

function walk(dir) {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) return walk(p);
        return /\.mdx?$/.test(e.name) ? [p] : [];
    });
}

// ---------- 保護不能翻的部分 ----------
// 先把程式碼、網址、HTML 標籤等換成 ⟦P0⟧ 這種記號，翻完再換回來，AI 就不會亂改。
const PROTECT_PATTERNS = [
    /^(`{3,}|~{3,})[^\n]*\n[\s\S]*?\n\1[ \t]*$/gm, // ``` 程式碼區塊
    /\$\$[\s\S]*?\$\$/g, // $$ 數學公式 $$
    /<!--[\s\S]*?-->/g, // HTML 註解
    /^:{2,}[^\n]*$/gm, // ::github{...} / :::note 這類指令行
    /`[^`\n]+`/g, // `行內程式碼`
    /(?<=\])\([^)\n]*\)/g, // [文字](網址) 的 (網址) 部分
    /<https?:\/\/[^>\s]+>/g, // <https://自動連結>
    /<\/?[a-zA-Z][^>\n]*>/g, // HTML 標籤本身（標籤之間的文字仍會翻）
];

function protect(text) {
    const slots = [];
    let out = text;
    for (const re of PROTECT_PATTERNS) {
        out = out.replace(re, (m) => {
            slots.push(m);
            return `⟦P${slots.length - 1}⟧`;
        });
    }
    return { text: out, slots };
}

function restore(text, original, slots, fixSlot) {
    // 原本出現在文中的每個記號，翻譯後都必須剛好出現一次
    for (const token of original.match(/⟦P\d+⟧/g) ?? []) {
        const count = text.split(token).length - 1;
        if (count !== 1) throw new Error(`保護記號 ${token} 出現 ${count} 次（應為 1 次）`);
    }
    // 保護內容裡也可能有 ⟦P..⟧ 字樣（巢狀），所以從後往前還原
    for (let i = slots.length - 1; i >= 0; i--) {
        text = text.replace(`⟦P${i}⟧`, () => fixSlot(slots[i]));
    }
    return text;
}

// ---------- 相對路徑修正 ----------
// 譯文放在不同資料夾，./cover.jpg 這類相對路徑要改成從新位置算過去
function makeRelFixer(srcFile, outFile) {
    const srcDir = path.dirname(srcFile);
    const outDir = path.dirname(outFile);
    const fix = (p) => {
        if (!/^\.{1,2}\//.test(p)) return p; // 只處理 ./ 或 ../ 開頭
        let r = toPosix(path.relative(outDir, path.resolve(srcDir, p)));
        if (!r.startsWith(".")) r = "./" + r;
        return r;
    };
    const fixSlot = (s) =>
        s
            .replace(/^\((\.{1,2}\/[^)\s]*)/, (_, p) => "(" + fix(p)) // (./img.png)
            .replace(/(\s(?:src|href)=["'])(\.{1,2}\/[^"']*)/g, (_, a, p) => a + fix(p)); // <img src="./x">
    return { fix, fixSlot };
}

// ---------- 切段 ----------
function chunk(text) {
    const parts = text.split(/\n{2,}/);
    const chunks = [];
    let cur = "";
    for (const p of parts) {
        if (cur && cur.length + p.length + 2 > CHUNK_SIZE) {
            chunks.push(cur);
            cur = p;
        } else {
            cur = cur ? cur + "\n\n" + p : p;
        }
    }
    if (cur) chunks.push(cur);
    return chunks;
}

// ---------- 提示詞 ----------
const bodyPrompt = (src, lang) => `You are a professional translator for a personal tech blog.
Translate the Markdown the user sends from ${LANG_NAMES[src]} into ${LANG_NAMES[lang]}.
Be accurate and faithful: do not add, omit or summarize anything.

Rules:
- Output ONLY the translated Markdown. No explanations, no code fences around the whole answer.
- Keep every token like ⟦P0⟧, ⟦P12⟧ exactly as is, exactly once, in the matching position.
- Keep all Markdown syntax (#, -, *, >, |, numbering, blank lines) unchanged.
- Do not translate product names, brand names, or proper nouns (e.g. Astro, GitHub, Bangumi, Meting, RSS).
- Keep the author's tone. Write natural ${LANG_NAMES[lang]}, not word-for-word translation.`;

const fieldsPrompt = (src, lang) => `Translate the values of this JSON object from ${LANG_NAMES[src]} into ${LANG_NAMES[lang]}.
Return ONLY a JSON object with exactly the same keys. Do not translate proper nouns or product names.`;

function parseJsonReply(reply) {
    const m = reply.match(/\{[\s\S]*\}/);
    if (!m) throw new Error("AI 沒有回傳 JSON");
    return JSON.parse(m[0]);
}

async function translateBody(body, src, lang) {
    const { text, slots } = protect(body);
    const out = [];
    for (const c of chunk(text)) {
        if (!/[^\s⟦⟧P\d]/.test(c)) {
            out.push(c); // 整段都是程式碼/記號，不用翻
            continue;
        }
        out.push((await callLLM(bodyPrompt(src, lang), c)).trim());
    }
    return { text: out.join("\n\n"), original: text, slots };
}

async function translateFields(data, src, lang) {
    const fields = {};
    for (const k of FRONTMATTER_FIELDS) {
        if (typeof data[k] === "string" && data[k].trim()) fields[k] = data[k];
    }
    if (Object.keys(fields).length === 0) return {};
    const result = parseJsonReply(await callLLM(fieldsPrompt(src, lang), JSON.stringify(fields, null, 2)));
    for (const k of Object.keys(fields)) {
        if (typeof result[k] !== "string") throw new Error(`frontmatter 欄位 ${k} 沒有翻譯結果`);
    }
    return result;
}

async function translateFile(srcFile, outFile, lang) {
    const raw = fs.readFileSync(srcFile, "utf8");
    const { data, content } = matter(raw);
    const src = sourceLangOf(data);
    const { fix, fixSlot } = makeRelFixer(srcFile, outFile);

    // 1. 內文（失敗會自動重試一次）
    let body;
    for (let attempt = 1; ; attempt++) {
        try {
            const { text, original, slots } = await translateBody(content, src, lang);
            body = restore(text, original, slots, fixSlot);
            break;
        } catch (e) {
            if (attempt >= 2) throw e;
            console.warn(`    重試中：${e.message}`);
        }
    }

    // 2. frontmatter
    const newData = { ...data, ...(await translateFields(data, src, lang)), lang };
    for (const [k, v] of Object.entries(newData)) {
        if (typeof v === "string") newData[k] = fix(v); // image: ./cover.jpg 等
    }

    const note = outFile.endsWith(".mdx")
        ? `{/* 此檔由 scripts/translate-posts.mjs 自動產生，請修改原文：${toPosix(srcFile)} */}`
        : `<!-- 此檔由 scripts/translate-posts.mjs 自動產生，請修改原文：${toPosix(srcFile)} -->`;

    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, matter.stringify(`${note}\n\n${body.trim()}\n`, newData));
}

// ---------- 主程式 ----------
async function main() {
    if (!hasApiKey() && !DRY_RUN) {
        console.warn("⚠ 找不到 API 金鑰（.env 的 GEMINI_API_KEY 或 ANTHROPIC_API_KEY），略過文章翻譯（現有譯文保持不變）。");
        return;
    }
    const cache = fs.existsSync(CACHE_FILE) ? JSON.parse(fs.readFileSync(CACHE_FILE, "utf8")) : {};
    const saveCache = () => {
        const sorted = Object.fromEntries(Object.entries(cache).sort());
        fs.writeFileSync(CACHE_FILE, JSON.stringify(sorted, null, 2) + "\n");
    };

    const sources = walk(SOURCE_DIR);
    const jobs = [];
    const expected = new Set(); // 應該存在的譯文：語言/相對路徑
    for (const srcFile of sources) {
        const raw = fs.readFileSync(srcFile, "utf8");
        const { data } = matter(raw);
        if (data.draft === true || data.translate === false || data.encrypted === true) continue; // 草稿、指定不翻、加密文章
        const rel = toPosix(path.relative(SOURCE_DIR, srcFile));
        for (const lang of targetsFor(sourceLangOf(data))) {
            const outFile = path.join(OUTPUT_DIR, lang, rel);
            const key = `${lang}/${rel}`;
            expected.add(key);
            // 【修改】算指紋前先把換行符號統一成 LF：Windows 上檔案可能被轉成 CRLF，
            // 內容沒變但指紋不同，會白白重翻。為了相容舊紀錄，新舊兩種指紋符合任一個都算沒變。
            const hash = sha(`${PROMPT_VERSION}\n${lang}\n${raw.replace(/\r\n/g, "\n")}`);
            const legacyHash = sha(`${PROMPT_VERSION}\n${lang}\n${raw}`);
            if (!FORCE && (cache[key] === hash || cache[key] === legacyHash) && fs.existsSync(outFile)) continue;
            jobs.push({ srcFile, outFile, lang, key, hash });
        }
    }

    // 原文已刪除、改成草稿、或原文語言改變 → 刪掉不再需要的譯文
    for (const lang of new Set([...TARGET_LANGS, SOURCE_LANG])) {
        for (const f of walk(path.join(OUTPUT_DIR, lang))) {
            const rel = toPosix(path.relative(path.join(OUTPUT_DIR, lang), f));
            if (!expected.has(`${lang}/${rel}`)) {
                console.log(`🗑  不再需要，移除譯文 ${toPosix(f)}`);
                if (!DRY_RUN) {
                    fs.rmSync(f);
                    delete cache[`${lang}/${rel}`];
                }
            }
        }
    }

    if (jobs.length === 0) {
        console.log("✓ 所有文章的譯文都是最新的。");
        if (!DRY_RUN) saveCache();
        return;
    }
    console.log(`需要翻譯 ${jobs.length} 份：`);
    let failed = 0;
    for (const job of jobs) {
        console.log(`→ [${job.lang}] ${toPosix(job.srcFile)}`);
        if (DRY_RUN) continue;
        try {
            await translateFile(job.srcFile, job.outFile, job.lang);
            cache[job.key] = job.hash;
            saveCache(); // 每完成一篇就存，中斷也不會白翻
        } catch (e) {
            failed++;
            console.error(`  ✗ 失敗：${e.message}（保留舊譯文）`);
        }
    }
    if (failed) {
        console.error(`有 ${failed} 份翻譯失敗，請看上方訊息後重跑。`);
        process.exitCode = 1;
    } else {
        console.log("✓ 完成");
    }
}

main();