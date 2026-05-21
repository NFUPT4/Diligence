<!--
  - Copyright (c) 2026 NFUPT4. All rights reserved.
  - This source code is licensed under the CC BY-NC-SA
  - (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
  - This software is protected by copyright law. Reproduction, distribution, or use for commercial
  - purposes is prohibited without the organization's permission. If you have any questions or require
  - permission, please contact NFUPT4 https://gitee.com/nfupt4.
  -->

<template>
    <div class="dg-style-changer dsc">
        <el-segmented
            v-model="currentStyle"
            :options="styles">
            <template #default="scope">
                <i :class="scope.item.icon" />

                <span class="dsc-label">{{ scope.item.label }}</span>
            </template>
        </el-segmented>
    </div>
</template>

<script lang="ts" setup>
    /**
     * @file DgStyleChanger.vue
     * @author edocsitahw
     * @version 1.1
     * @date 2026/05/21 22:02
     * @desc
     * @copyright CC BY-NC-SA
     * */
    import useThemeStore from "@/stores/theme.store";
    import { ref, watchEffect } from "vue";

    /* state */
    const themeStore = useThemeStore();
    const currentStyle = ref(themeStore.theme);

    const styles = [
        { label: "暗夜", value: "dark", icon: "fa-solid fa-moon" },
        { label: "日间", value: "light", icon: "fa-solid fa-sun" }
    ];

    /* methods */
    watchEffect(() => themeStore.set(currentStyle.value));
</script>

<style lang="sass" scoped>
    @use "@/style/global" as *

    .dsc

        & .el-segmented
            --el-segmented-item-selected-color: var(--el-text-color-primary)
            --el-segmented-item-selected-bg-color: var(--change-bg)
            --el-border-radius-base: 16px

        &-label
            @include mobile()
                display: none
</style>
