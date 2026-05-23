/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file locale.store.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/21 23:20
 * @desc
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
import { getLanguages, getDefaultLanguage, getConfig, load } from "@/locales";
import { DG_LOCALE_KEY } from "@/utils/constant";
import { computed, ref } from "vue";
import { defineStore } from "pinia";
import { useI18n } from "vue-i18n";


type LocaleCode = string;

export const useLocaleStore = defineStore("locale", () => {
    /* state */
    const i18n = useI18n();

    const locale = ref<LocaleCode>(localStorage.getItem(DG_LOCALE_KEY) || getDefaultLanguage());

    const manualLocale = ref<LocaleCode>("");

    /* getters */
    const languages = computed(() => getLanguages().filter(lang => lang.enabled));

    const defaultLanguage = computed(getDefaultLanguage);

    const config = computed(getConfig);

    /* methods */
    const set = async (code: LocaleCode) => {
        // 原有 set 逻辑不变
        const messages = await load(code);

        i18n.locale.value = code;
        i18n.setLocaleMessage(code, messages);

        locale.value = code;

        localStorage.setItem(DG_LOCALE_KEY, code);
        document.documentElement.lang = code;

        const dir = getLanguages().filter(l => l.code === code)[0]?.dir;

        if (dir) document.documentElement.dir = dir;

        return true;
    };

    const setManualLocale = (code: LocaleCode) => {
        manualLocale.value = code;
    };

    const detectBrowserLanguage = () => {
        const browserLang =
            navigator.language || (navigator as typeof navigator & { userLanguage: string }).userLanguage;

        const languageCodes = languages.value.map(l => l.code);

        if (languageCodes.includes(browserLang)) return browserLang;

        const baseLanguage = browserLang.split("-")[0] as string;
        const matchedLanguage = languageCodes.find(c => c.startsWith(baseLanguage));

        return matchedLanguage || defaultLanguage.value;
    };

    const init = async () => {
        if (config.value.autoDetect)
            await set(detectBrowserLanguage());

        else
            await set(locale.value);
    }

    const toggleLanguage = async (code?: string): Promise<boolean> => {
        // 如果直接传入了 code，则切换并记录（可扩展，目前组件调用无参数）
        if (code) {
            await set(code);

            setManualLocale(code);

            return true;
        }

        // 优先使用手动记忆的目标语言
        if (manualLocale.value && manualLocale.value !== locale.value) {
            const oldLocale = locale.value;

            await set(manualLocale.value);

            manualLocale.value = oldLocale;

            return true;
        }

        const recommended = detectBrowserLanguage();

        if (recommended !== locale.value) {
            await set(recommended);

            manualLocale.value = "";

            return true;
        }

        return false;
    };

    return {
        locale,
        manualLocale,
        languages,
        defaultLanguage,
        config,
        set,
        setManualLocale,
        detectBrowserLanguage,
        init,
        toggleLanguage,
    };
});


export default useLocaleStore;
