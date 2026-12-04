// scripts/find-hardcoded.mjs
// 掃描元件與頁面，列出「寫死在程式裡、沒有用 i18n()」的中日文字串，方便你逐一改成 i18n(Key.xxx)。
// 用法：node scripts/find-hardcoded.mjs  （只讀檔，不會修改任何東西）
import fs from "node:fs";
import path from "node:path";

const SCAN_DIRS = ["src/components", "src/layouts", "src/pages"];
const EXTS = /\.(astro|svelte|vue|tsx|jsx|ts)$/;
// 【修改】改用 \u 編碼寫範圍，避免複製貼上時字元跑掉、把 emoji 也誤判成中文
const CJK = /[぀-ヿ㐀-鿿豈-﫿]+/; // 中文 + 日文假名

function walk(dir) {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const p = path.join(dir, e.name);
        return e.isDirectory() ? walk(p) : EXTS.test(e.name) ? [p] : [];
    });
}

let total = 0;
for (const file of SCAN_DIRS.flatMap(walk)) {
    // 【修改】用 \r?\n 切行：Windows 的換行是 \r\n，原本只切 \n 會留下 \r，導致 // 註解沒被去掉而誤判
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    let inBlockComment = false;
    const hits = [];
    lines.forEach((line, i) => {
        let code = line;
        if (inBlockComment) {
            const end = code.indexOf("*/");
            if (end === -1) return;
            code = code.slice(end + 2);
            inBlockComment = false;
        }
        code = code
            .replace(/<!--.*?-->/g, "")
            .replace(/\/\*.*?\*\//g, "")
            .replace(/(^|[^:"'`])\/\/.*$/, "$1"); // 去掉 // 註解（保留 https://）
        if (code.includes("/*")) {
            inBlockComment = true;
            code = code.slice(0, code.indexOf("/*"));
        }
        if (/^\s*\*/.test(code)) return; // JSDoc 中間行
        // 【新增】console.log / warn / error 只有開發者在主控台看得到，訪客看不到，不列出
        if (/^\s*console\.(log|info|warn|error|debug)\(/.test(code)) return;
        if (CJK.test(code)) hits.push(`  ${String(i + 1).padStart(4)}: ${line.trim()}`);
    });
    if (hits.length) {
        console.log(`\n${file}`);
        console.log(hits.join("\n"));
        total += hits.length;
    }
}
console.log(total ? `\n共 ${total} 行含有寫死的中日文。` : "沒有找到寫死的中日文 🎉");