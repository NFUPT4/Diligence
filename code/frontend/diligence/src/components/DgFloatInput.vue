<!--
  - Copyright (c) 2026 NFUPT4. All rights reserved.
  - This source code is licensed under the CC BY-NC-SA
  - (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
  - This software is protected by copyright law. Reproduction, distribution, or use for commercial
  - purposes is prohibited without the organization's permission. If you have any questions or require
  - permission, please contact NFUPT4 https://gitee.com/nfupt4.
  -->

<template>
    <div class="dg-float-input dfi">
        <label
            :for="labelId"
            class="dfi-label">
            <slot name="label">
                {{ label }}
            </slot>
        </label>

        <el-input
            :id="labelId"
            v-model="value"
            placeholder="1" />
    </div>
</template>

<script lang="ts" setup>
    /**
     * @file DgFloatInput.vue
     * @author edocsitahw
     * @version 1.1
     * @date 2026/04/13 19:31
     * @desc 标签浮动输入框组件
     * @copyright CC BY-NC-SA
     * */
    const props = defineProps({
        labelId: { type: String },
        label: { type: String }
    });

    const value = defineModel("value", { type: String, default: "" });
</script>

<style lang="sass" scoped>

    .dfi
        position: relative

        &:focus-within &-label
            top: 0.45rem
            transform: translateY(0)
            font-size: 0.75rem
            color: #6c8eff

        &:has(input:not(:placeholder-shown)) &-label
            top: 0.45rem
            transform: translateY(0)
            font-size: 0.75rem
            color: #5f6f8a   /* 非聚焦时柔和一点 */

        &-label
            position: absolute
            left: 1rem
            top: 50%
            transform: translateY(-50%)
            font-size: 1rem
            color: #7b8ba3
            pointer-events: none     /* 让鼠标穿透直接点到输入框 */
            transition: 0.2s cubic-bezier(0.2, 0.9, 0.4, 1.1)
            background: transparent

        &:deep(.el-input)
            all: unset

        &:deep(.el-input__wrapper)
            all: unset
            display: block
            box-sizing: border-box

        &:deep(.el-input__inner)
            all: unset

        &:deep(.el-input__inner)
            width: 100%
            padding: 1.5rem 1rem 0.5rem 1rem
            box-sizing: border-box
            font-size: 1rem
            border: 1.5px solid #cfdfed
            border-radius: 16px
            outline: none
            transition: all 0.2s
            background: white

            &::placeholder
                color: transparent
</style>
