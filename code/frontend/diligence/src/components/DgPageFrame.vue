<!--
  - Copyright (c) 2026 NFUPT4. All rights reserved.
  - This source code is licensed under the CC BY-NC-SA
  - (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
  - This software is protected by copyright law. Reproduction, distribution, or use for commercial
  - purposes is prohibited without the organization's permission. If you have any questions or require
  - permission, please contact NFUPT4 https://gitee.com/nfupt4.
  -->

<template>
    <div class="dg-page-frame dpf">
        <!-- 主体内容 -->
        <div class="dpf-container">
            <!-- 头部 -->
            <div class="dpf-container-header">
                <h1 class="dpf-container-header-title">{{ title }}</h1>

                <el-breadcrumb
                    class="dpf-container-header-breadcrumb"
                    separator="/">
                    <el-breadcrumb-item to="/">
                        <i class="fas fa-home" /> {{ $t("common.link.home") }}
                    </el-breadcrumb-item>

                    <slot name="breadcrumb" />
                </el-breadcrumb>
            </div>

            <!-- 布局内容 -->
            <div
                class="dpf-container-body"
                v-if="$slots.left || $slots.right">
                <div
                    class="dpf-container-body-left"
                    v-if="$slots.left">
                    <slot name="left" />
                </div>

                <div
                    class="dpf-container-body-right"
                    v-if="$slots.right">
                    <slot name="right" />
                </div>
            </div>

            <slot v-else />
        </div>
    </div>
</template>

<script lang="ts" setup>
    /**
     * @file DgPageFrame.vue
     * @author edocsitahw
     * @version 1.1
     * @date 2026/05/07 13:00
     * @desc 功能性页面框架组件
     * @copyright CC BY-NC-SA
     * */
    import { ref, reactive, computed, watch } from "vue";
    import type { Ref, Reactive, PropType } from "vue";

    /* state */
    const props = defineProps({
        title: {
            type: String,
            required: true
        }
    });
</script>

<style lang="sass" scoped>
    @use "@/style/global" as *


    .dpf
        display: flex
        flex-direction: column
        min-height: 100%
        width: 100%
        align-items: center
        background: var(--clock-status-bg)

        &-container
            height: 100%
            font-family: 'Inter', sans-serif
            color: #1e293b

            +pc()
                width: 80%

            +mobile()
                width: 90%

            &-header
                margin-top: 24px
                margin-bottom: 28px

                &-title
                    font-size: 1.8rem
                    font-weight: 700
                    color: #0f172a

                &-breadcrumb
                    margin-top: 12px
                    font-size: 0.85rem
                    color: #5b6e8c

            &-body
                display: grid
                grid-template-columns: 1fr 360px
                gap: 28px

                +mobile()
                    grid-template-columns: 1fr
</style>
