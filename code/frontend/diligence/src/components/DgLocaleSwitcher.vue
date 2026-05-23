<!--
  - Copyright (c) 2026 NFUPT4. All rights reserved.
  - This source code is licensed under the CC BY-NC-SA
  - (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
  - This software is protected by copyright law. Reproduction, distribution, or use for commercial
  - purposes is prohibited without the organization's permission. If you have any questions or require
  - permission, please contact NFUPT4 https://gitee.com/nfupt4.
  -->

<template>
    <div class="dg-locale-switcher dls">
        <el-tooltip
            v-if="innerShowType === 'toggle'"
            :content="$t(LOCAL('switch'))">
            <el-button
                class="dls-btn"
                circle
                @click="toggleLanguage"
                :title="$t(LOCAL('quick-switch'))">
                <template #icon>
                    <i class="fa-solid fa-language" />
                </template>
            </el-button>
        </el-tooltip>

        <el-select
            v-else
            v-model="language"
            class="dls-select"
            size="small"
            @change="handleSelectChange"
            :placeholder="$t(LOCAL('switch'))">
            <el-option
                v-for="option in localeStore.languages"
                :key="option.code"
                :label="option.name"
                :value="option.code" />
        </el-select>
    </div>
</template>

<script lang="ts" setup>
    /**
     * @file DgLocaleSwitcher.vue
     * @author edocsitahw
     * @version 1.1
     * @date 2026/05/21 23:16
     * @desc
     * @copyright CC BY-NC-SA
     * */
    import useLocaleStore from "@/stores/locale.store";
    import { computed, PropType, ref, watch } from "vue";

    /* props */
    const props = defineProps({
        showType: {
            type: String as PropType<"select" | "toggle">,
            default: "toggle"
        }
    });

    /* state */
    const localeStore = useLocaleStore();

    const innerShowType = ref(props.showType);
    const selectedLang = ref(localeStore.locale);

    /* computed */
    const language = computed({
        get: () => localeStore.locale,
        set: (value: string) => localeStore.set(value)
    });

    const toggleLanguage = async () => {
        const result = await localeStore.toggleLanguage();

        if (!result) innerShowType.value = "select";
    };

    const handleSelectChange = async (code: string) => {
        // 切换语言
        await localeStore.set(code);

        // 记录为用户手动选择的目标语言
        localeStore.setManualLocale(code);

        // 如果是因为无法自动切换才显示的下拉，现在用户已选择，恢复为 toggle 模式
        if (innerShowType.value === "select" && props.showType === "toggle")
            innerShowType.value = "toggle";

    };

    /* methods */
    const LOCAL = (key: string, type: string = "template") => `locale-switcher.${type}.${key}`;

    /* watch */
    watch(
        () => localeStore.locale,
        newVal => {
            selectedLang.value = newVal;
            // 如果当前显示模式不是 props 指定的（比如因为切换失败变成了 select），可以尝试恢复
            if (innerShowType.value !== props.showType) {
                innerShowType.value = props.showType;
            }
        }
    );
</script>

<style lang="sass" scoped></style>
