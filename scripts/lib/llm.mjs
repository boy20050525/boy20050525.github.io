// scripts/lib/llm.mjs — Gemini 版
// 其他腳本只用 callLLM / hasApiKey / LANG_NAMES，所以整個換掉這個檔案即可。
import { GoogleGenAI } from "@google/genai";

try {
    process.loadEnvFile?.(".env"); // Node 20.12+ 內建，不需要 dotenv
} catch {
    // 沒有 .env 也沒關係
}

export const MODEL = process.env.TRANSLATE_MODEL || "gemini-3.8-flash";

export function hasApiKey() {
    return Boolean(process.env.GEMINI_API_KEY);
}

let ai;
const getAI = () => (ai ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }));

// 免費額度有每分鐘次數限制：遇到 429 就等一下再重試
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function callLLM(system, user) {
    for (let attempt = 1; ; attempt++) {
        try {
            const interaction = await getAI().interactions.create({
                model: MODEL,
                input: user,
                system_instruction: system,
            });
            const text = interaction.output_text;
            if (!text) throw new Error("Gemini 沒有回傳文字（可能被安全機制擋下）");
            return text;
        } catch (e) {
            const rateLimited = e?.status === 429 || /429|RESOURCE_EXHAUSTED/i.test(String(e?.message));
            if (rateLimited && attempt <= 5) {
                const wait = 15000 * attempt;
                console.warn(`    達到免費額度限制，${wait / 1000} 秒後重試（${attempt}/5）`);
                await sleep(wait);
                continue;
            }
            throw e;
        }
    }
}

/** 語言代碼（與 src/i18n/language.ts 相同）→ 給 AI 看的語言描述 */
export const LANG_NAMES = {
    en: "English",
    zh_hant: "Traditional Chinese (Taiwan)",
    zh_hans: "Simplified Chinese (Mainland China)",
    ja: "Japanese",
    ko: "Korean",
    fr: "French",
    de: "German",
    es: "Spanish",
    ru: "Russian",
    tr: "Turkish",
    ar: "Arabic",
    th: "Thai",
    vi: "Vietnamese",
    id: "Indonesian",
};