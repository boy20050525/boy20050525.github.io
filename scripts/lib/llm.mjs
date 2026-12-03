// scripts/lib/llm.mjs — Gemini 版
// 其他腳本只用 callLLM / hasApiKey / LANG_NAMES，所以整個換掉這個檔案即可。
import { GoogleGenAI } from "@google/genai";

try {
    process.loadEnvFile?.(".env"); // Node 20.12+ 內建，不需要 dotenv
} catch {
    // 沒有 .env 也沒關係
}

export const MODEL = process.env.TRANSLATE_MODEL || "gemini-3.8-flash";

// 【新增】每次呼叫 AI 之間至少間隔幾毫秒，避免一下子撞到免費版的每分鐘上限
// 預設 6000（每分鐘最多 10 次）；還是常撞到 429 就在 .env 加 TRANSLATE_INTERVAL_MS=12000 之類放慢
const MIN_INTERVAL_MS = Number(process.env.TRANSLATE_INTERVAL_MS ?? 6000);
let lastCallAt = 0;

export function hasApiKey() {
    return Boolean(process.env.GEMINI_API_KEY);
}

let ai;
const getAI = () => (ai ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }));

// 免費額度有每分鐘次數限制：遇到 429 就等一下再重試
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function callLLM(system, user) {
    for (let attempt = 1; ; attempt++) {
        // 【新增】節流：距離上一次呼叫不到 MIN_INTERVAL_MS 就先等
        const waitBefore = lastCallAt + MIN_INTERVAL_MS - Date.now();
        if (waitBefore > 0) await sleep(waitBefore);
        lastCallAt = Date.now();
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
            const message = String(e?.message);
            // 【新增】每日額度用完：再等幾十秒也沒用，直接停止並說明
            if (/PerDay/i.test(message)) {
                throw new Error(
                    `今天 ${MODEL} 的免費額度已用完，太平洋時間午夜（台灣下午 3～4 點）重置；也可以在 .env 用 TRANSLATE_MODEL 換一個模型`,
                );
            }
            const rateLimited = e?.status === 429 || /429|RESOURCE_EXHAUSTED/i.test(message);
            // 【新增】503：Google 伺服器忙碌，跟你的額度無關，等一下再試即可
            const overloaded = e?.status === 503 || /503|UNAVAILABLE|overloaded|high demand/i.test(message);
            // 【修改】原本只在 rateLimited 時重試，現在 overloaded（503）也會重試
            if ((rateLimited || overloaded) && attempt <= 5) {
                const wait = 15000 * attempt;
                // 【修改】訊息分開顯示是「額度限制」還是「伺服器忙碌」
                const reason = overloaded ? "Gemini 伺服器忙碌（503）" : "達到免費額度限制";
                console.warn(`    ${reason}，${wait / 1000} 秒後重試（${attempt}/5）`);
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