<!--
  - Copyright (c) 2026 NFUPT4. All rights reserved.
  - This source code is licensed under the CC BY-NC-SA
  - (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
  - This software is protected by copyright law. Reproduction, distribution, or use for commercial
  - purposes is prohibited without the organization's permission. If you have any questions or require
  - permission, please contact NFUPT4 https://gitee.com/nfupt4.
  -->

<template>
    <dg-card class="dg-panel dp">
        <template #title>
            <slot name="title" />
        </template>

        <template #badge>
            <slot name="badge" />
        </template>

        <slot />
    </dg-card>
</template>

<script lang="ts" setup>
    /**
     * @file DgPanel.vue
     * @author edocsitahw
     * @version 1.1
     * @date 2026/05/04 16:52
     * @desc
     * @copyright CC BY-NC-SA
     * */
    import DgCard from "@/components/DgCard.vue";
</script>

<style lang="sass" scoped>

    .dp

        &:deep()
            background: var(--bg-card)
            border-radius: var(--card-radius)
            border: 1px solid var(--border-light)
            box-shadow: var(--shadow-sm)
            transition: all 0.2s ease

        & > :deep([class*="header"])
            padding: 20px 24px 12px 24px
            border-bottom: 1px solid #f0f2f5
            display: flex
            justify-content: space-between
            align-items: center
</style>
