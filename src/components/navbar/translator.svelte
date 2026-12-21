<script lang="ts">
import { onDestroy, onMount } from "svelte";

import { BREAKPOINT_LG } from "@constants/breakpoints";
import { getTranslateLanguageFromConfig, getSiteLanguage, setStoredLanguage, getStoredLanguage, getDefaultLanguage, getSourceLangForTarget, redirectToPostVersion } from "@/utils/language"; // 【修改】多 import getSourceLangForTarget；【新增】getStoredLanguage、redirectToPostVersion（文章版本自動分流）
import { onClickOutside } from "@utils/widget";
import { siteConfig } from "@/config";
import { getSupportedTranslateLanguages } from "@/i18n/language";
import DropdownItem from "@/components/common/DropdownItem.svelte";
import DropdownPanel from "@/components/common/DropdownPanel.svelte";
import Icon from "@components/common/icon.svelte";
import { i18n } from "@i18n/translation"; // 【新增】
import I18nKey from "@i18n/i18nKey"; // 【新增】


// 【新增】選單標題：顯示網站語言的「選擇語言」，不是英文時後面再附上英文，看不懂目前語言的人也找得到
const selectLanguageLabel = i18n(I18nKey.selectLanguage);
const selectLanguageTitle = selectLanguageLabel === "Select Language"
    ? selectLanguageLabel
    : `${selectLanguageLabel} / Select Language`;

let isOpen = $state(false);
let translatePanel: HTMLElement | undefined = $state();
let currentLanguage = $state("");

// 从统一配置动态获取支持的语言列表
const languages = getSupportedTranslateLanguages();

// 根据配置文件的语言设置获取源语言
const sourceLanguage = getTranslateLanguageFromConfig(
    getDefaultLanguage(),
);

function togglePanel() {
    isOpen = !isOpen;
}

function openPanel() {
    isOpen = true;
}

function closePanel() {
    isOpen = false;
}

async function changeLanguage(languageCode: string) {
    // 【新增】在文章頁切換語言時，如果這篇有該語言的版本，先存好語言設定、直接換到那個版本
    // 新頁面載入時 translate.js 會照存好的語言翻譯介面，所以這裡不用再做翻譯
    setStoredLanguage(languageCode);
    if (redirectToPostVersion(languageCode)) return;
    try {
        // 如果翻译脚本未加载，先加载
        if (!(window as any).translateScriptLoaded && typeof (window as any).loadTranslateScript === "function") {
            await (window as any).loadTranslateScript();
        }
        // 确认翻译脚本已加载
        if (!(window as any).translate) {
            console.warn("translate.js is not loaded");
            return;
        }
        // 获取翻译实例
        const translate = (window as any).translate;
        // 【新增】先依要切換的語言設定「原本語言」，選英文時中文的標題、內文才會被翻譯
        translate.language.setLocal(getSourceLangForTarget(languageCode, sourceLanguage));
        // 检查是否切换回源语言
        const localLang = translate.language.getLocal();
        // 统一使用 changeLanguage 方法
        translate.changeLanguage(languageCode);
        // 如果是切换回源语言，额外执行一次 reset 以确保在不刷新的情况下也能还原
        if (languageCode === localLang) {
            translate.reset();
        }
        // 同步保存到我们的缓存中
        setStoredLanguage(languageCode);
        // 更新当前 UI 状态
        currentLanguage = languageCode;
    } catch (error) {
        console.error("Failed to execute translation:", error);
    }
}

// 点击外部关闭面板
function handleClickOutside(event: MouseEvent) {
    if (!isOpen) return;
    onClickOutside(event, "translate-panel", "translate-switch", () => {
        isOpen = false;
    });
}

// 【新增】每次打開頁面（包含站內換頁）時，檢查要不要換到讀者語言的文章版本
function redirectIfNeeded() {
    redirectToPostVersion(getStoredLanguage());
}

// 【新增】讀者點文章上方的版本連結（例如在英文版點「繁體中文」）時，當作他換了語言：
// 存好新的語言再跳過去，下一篇文章也會跟著顯示同一種語言
function handleVersionLinkClick(event: MouseEvent) {
    const link = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>(
        ".post-translations a[data-translate-code]",
    );
    if (!link) return;
    const code = link.dataset.translateCode;
    if (!code) return;
    // 攔下這次點擊，不讓 swup 用站內換頁的方式開啟（要整頁重新載入，翻譯才會套用新語言）
    event.preventDefault();
    event.stopPropagation();
    setStoredLanguage(code);
    window.location.href = link.href;
}

// 组件挂载时添加事件监听和初始化默认语言
onMount(() => {
    document.addEventListener("click", handleClickOutside);
    // 【新增】capture 階段攔截版本連結，要比 swup 早一步處理
    document.addEventListener("click", handleVersionLinkClick, true);
    // 【新增】站內換頁完成時（swup），檢查文章版本
    document.addEventListener("swup:page:view", redirectIfNeeded);
    // 初始化当前语言为站点语言（优先缓存）
    currentLanguage = getSiteLanguage();
    // 【新增】第一次打開網頁時也檢查一次
    redirectIfNeeded();
});

onDestroy(() => {
    if (typeof document !== "undefined") {
        document.removeEventListener("click", handleClickOutside);
        document.removeEventListener("click", handleVersionLinkClick, true); // 【新增】
        document.removeEventListener("swup:page:view", redirectIfNeeded); // 【新增】
    }
});
</script>

{#if siteConfig.translate?.enable}
<div class="relative z-50" onmouseleave={closePanel}>
    <!-- 翻译按钮 -->
    <button
        aria-label="Language Translation"
        class="btn-plain scale-animation rounded-lg h-11 w-11 active:scale-90 flex items-center justify-center"
        id="translate-switch"
        onclick={() => { if (window.innerWidth < BREAKPOINT_LG) { openPanel(); } else { togglePanel(); } }}
        onmouseenter={openPanel}
    >
        <Icon icon="material-symbols:translate" class="text-[1.25rem] transition" />
    </button>
    <!-- 翻译面板 -->
    <div id="translate-panel-wrapper" class="fixed top-14.5 pt-5 right-4 w-[calc(100vw-2rem)] max-w-64 md:absolute md:top-11 md:right-0 md:w-64 md:pt-5 transition-all z-50" class:float-panel-closed={!isOpen}>
        <DropdownPanel
            bind:element={translatePanel}
            id="translate-panel"
            class="p-4 w-full"
        >
            <div class="text-sm font-medium text-(--primary) mb-3 px-1">
                {selectLanguageTitle}<!-- 【修改】原本寫死「选择语言 / Select Language」 -->
            </div>
            <div class="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto">
                {#each languages as lang}
                    <DropdownItem
                        isActive={currentLanguage === lang.code}
                        onclick={() => changeLanguage(lang.code)}
                        class="gap-3 p-2! h-auto!"
                        isLast={false}
                    >
                        <span class="text-lg transition">{lang.icon}</span>
                        <span class="text-sm transition grow text-left">{lang.name}</span>
                        {#if currentLanguage === lang.code}
                            <span class="ml-auto text-(--primary)">✓</span>
                        {/if}
                    </DropdownItem>
                {/each}
            </div>
        </DropdownPanel>
    </div>
</div>
{/if}

<style>
/* 滚动条样式 */
.overflow-y-auto::-webkit-scrollbar {
    width: 4px;
}

.overflow-y-auto::-webkit-scrollbar-track {
    background: transparent;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
    background: var(--scrollbar-bg);
    border-radius: 2px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
    background: var(--scrollbar-bg-hover);
}
</style>