// scripts/translate-ui.mjs
// 【修改】以基準語言檔（這裡設為 en.ts）為準，自動補齊其他語言檔：
//   1. 其他語言「缺少的 key」→ AI 翻譯後補上
//   2. 基準語言的文字「改過」的 key → AI 重新翻譯並覆蓋
// 用法：
//   node scripts/translate-ui.mjs            # 補齊
//   node scripts/translate-ui.mjs --dry-run  # 只列出會改哪些
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { callLLM, hasApiKey, LANG_NAMES } from "./lib/llm.mjs";

// ====== 設定區 ======
const LANG_DIR = "src/i18n/languages";
const KEY_FILE = "src/i18n/i18nKey.ts";
const LOCK_FILE = "src/i18n/.i18n-sync.json"; // 記錄上次同步時基準文字的 hash（要 commit）
const BASE_LANG = "en"; // 【修改】基準語言改成英文：介面文字以後先寫在 en.ts（原本是 "zh_hant"）
const TARGET_LANGS = ["zh_hant", "ja", "zh_hans"]; // 【修改】en 換成 zh_hant：繁中改由腳本自動維護（原本是 ["en", "ja", "zh_hans"]）
const BATCH_SIZE = 80; // 每次送給 AI 的字串數
// 想改成以中文為基準：上面兩行換回 "zh_hant" 與 ["en", "ja", "zh_hans"]，並刪掉 LOCK_FILE 再跑一次（現有翻譯不會被覆蓋）
// ====================

const DRY_RUN = process.argv.includes("--dry-run");
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 12);
const ENTRY_RE = /\[Key\.(\w+)\]\s*:\s*"((?:[^"\\]|\\.)*)"/g;
const placeholders = (s) => (s.match(/\{\d+\}/g) ?? []).sort().join(",");
const unquote = (inner) => JSON.parse(`"${inner.replace(/\\'/g, "'")}"`);

function readKeys() {
    const src = fs.readFileSync(KEY_FILE, "utf8");
    return [...src.matchAll(/^\s*(\w+)\s*=\s*["']/gm)].map((m) => m[1]);
}

function readLangFile(lang) {
    const file = path.join(LANG_DIR, `${lang}.ts`);
    if (!fs.existsSync(file)) return { file, src: null, values: {} };
    const src = fs.readFileSync(file, "utf8");
    const values = {};
    for (const m of src.matchAll(ENTRY_RE)) values[m[1]] = unquote(m[2]);
    return { file, src, values };
}

const prompt = (lang) => `You translate UI strings of a personal blog website from ${LANG_NAMES[BASE_LANG]} into ${LANG_NAMES[lang]}.
The user sends a JSON object: keys are identifiers, values are the source strings.
Return ONLY a JSON object with exactly the same keys and the translated values.
Rules:
- Keep placeholders like {0}, {1} exactly.
- Keep it short and natural, like real website UI (buttons, menus, labels).
- Do not translate product or proper names (e.g. Bangumi, Meting, RSS, Atom, GitHub).`;

async function translateBatch(obj, lang) {
    const reply = await callLLM(prompt(lang), JSON.stringify(obj, null, 2));
    const m = reply.match(/\{[\s\S]*\}/);
    if (!m) throw new Error("AI 沒有回傳 JSON");
    const out = JSON.parse(m[0]);
    for (const [k, v] of Object.entries(obj)) {
        if (typeof out[k] !== "string") throw new Error(`缺少 key：${k}`);
        if (placeholders(out[k]) !== placeholders(v)) {
            throw new Error(`佔位符不一致：${k}「${v}」→「${out[k]}」`);
        }
    }
    return out;
}

async function translateAll(obj, lang) {
    const keys = Object.keys(obj);
    const result = {};
    for (let i = 0; i < keys.length; i += BATCH_SIZE) {
        const part = Object.fromEntries(keys.slice(i, i + BATCH_SIZE).map((k) => [k, obj[k]]));
        for (let attempt = 1; ; attempt++) {
            try {
                Object.assign(result, await translateBatch(part, lang));
                break;
            } catch (e) {
                if (attempt >= 2) throw e;
                console.warn(`  重試中：${e.message}`);
            }
        }
    }
    return result;
}

// 把翻好的字串寫回 .ts 檔
function writeLangFile(lang, target, base, translated) {
    const lit = (s) => JSON.stringify(s);
    if (target.src === null) {
        // 新語言：用基準檔當模板產生整個檔案
        let src = base.src.replace(ENTRY_RE, (all, k) =>
            k in translated ? `[Key.${k}]: ${lit(translated[k])}` : all,
        );
        src = src.replace(new RegExp(`export const ${BASE_LANG}\\b`), `export const ${lang}`);
        fs.writeFileSync(target.file, src);
        return;
    }
    let src = target.src;
    const missing = [];
    for (const [k, v] of Object.entries(translated)) {
        if (k in target.values) {
            const re = new RegExp(`(\\[Key\\.${k}\\]\\s*:\\s*)"(?:[^"\\\\]|\\\\.)*"`);
            src = src.replace(re, (_, head) => head + lit(v));
        } else {
            missing.push(`    [Key.${k}]: ${lit(v)},`);
        }
    }
    if (missing.length) {
        const end = src.lastIndexOf("};");
        let before = src.slice(0, end).trimEnd();
        if (/["'`]$/.test(before)) before += ","; // 最後一筆沒有逗號時補上
        src = `${before}\n\n    // ↓ 由 scripts/translate-ui.mjs 自動補上（請檢查）\n${missing.join("\n")}\n${src.slice(end)}`;
    }
    fs.writeFileSync(target.file, src);
}

async function main() {
    const keys = readKeys();
    const base = readLangFile(BASE_LANG);
    if (base.src === null) throw new Error(`找不到基準語言檔 ${base.file}`);

    const noBase = keys.filter((k) => !(k in base.values));
    if (noBase.length) {
        console.warn(`⚠ 以下 key 在 ${BASE_LANG}.ts 還沒有文字，請先補上：\n  ${noBase.join(", ")}`);
    }

    const lock = fs.existsSync(LOCK_FILE) ? JSON.parse(fs.readFileSync(LOCK_FILE, "utf8")) : {};
    let failed = 0;

    for (const lang of TARGET_LANGS) {
        const target = readLangFile(lang);
        const firstSync = !lock[lang];
        lock[lang] ??= {};
        const todo = {};
        for (const k of keys) {
            if (!(k in base.values)) continue;
            const h = sha(base.values[k]);
            if (!(k in target.values)) todo[k] = base.values[k]; // 缺少
            else if (firstSync) lock[lang][k] = h; // 第一次同步：現有翻譯視為正確
            else if (lock[lang][k] !== h) todo[k] = base.values[k]; // 基準文字改過
        }
        const extra = Object.keys(target.values).filter((k) => !keys.includes(k));
        if (extra.length) console.warn(`⚠ ${lang}.ts 有 i18nKey.ts 沒有的 key：${extra.join(", ")}`);

        const n = Object.keys(todo).length;
        if (n === 0) {
            console.log(`✓ ${lang}：已是最新`);
            continue;
        }
        console.log(`→ ${lang}：${n} 個字串需要翻譯${target.src === null ? "（新建檔案）" : ""}`);
        const list = Object.keys(todo);
        for (const k of list.slice(0, 30)) console.log(`    ${k}: ${todo[k]}`);
        if (list.length > 30) console.log(`    ……以及另外 ${list.length - 30} 個`);
        if (DRY_RUN) continue;
        if (!hasApiKey()) {
            console.warn("⚠ 找不到 API 金鑰（.env 的 GEMINI_API_KEY 或 ANTHROPIC_API_KEY），略過。");
            failed++;
            continue;
        }
        try {
            const translated = await translateAll(todo, lang);
            writeLangFile(lang, target, base, translated);
            for (const k of Object.keys(todo)) lock[lang][k] = sha(base.values[k]);
            if (target.src === null) {
                console.log(`  已建立 ${target.file}，記得在 src/i18n/language.ts 的 localTranslations 註冊 ${lang}`);
            }
        } catch (e) {
            failed++;
            console.error(`  ✗ ${lang} 失敗：${e.message}`);
        }
    }

    if (!DRY_RUN) fs.writeFileSync(LOCK_FILE, JSON.stringify(lock, null, 2) + "\n");
    if (failed) process.exitCode = 1;
}

main().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
});