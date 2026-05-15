<!--
  - Copyright (c) 2026 NFUPT4. All rights reserved.
  - This source code is licensed under the CC BY-NC-SA
  - (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
  - This software is protected by copyright law. Reproduction, distribution, or use for commercial
  - purposes is prohibited without the organization's permission. If you have any questions or require
  - permission, please contact NFUPT4 https://gitee.com/nfupt4.
  -->

<template>
    <div
        class="dg-float-input dfi"
        v-bind="attrs.root">
        <label
            v-bind="{ for: $attrs.id as Optional<string> }"
            class="dfi-label">
            <slot name="label">
                {{ $attrs.placeholder }}
            </slot>
        </label>

        <el-input
            v-bind="attrs.input"
            placeholder=" ">
            <template
                v-for="(_, slotName) in $slots"
                :key="slotName"
                #[slotName]="slotProps">
                <slot
                    :name="slotName"
                    v-bind="slotProps" />
            </template>
        </el-input>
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
    import { Optional } from "@/types/common";
    import { computed, useAttrs } from "vue";

    interface Attrs {
        root: Record<string, any>;
        input: Record<string, any>;
    }

    const rawAttrs = useAttrs();

    const attrs = computed<Attrs>(() => {
        const result: Attrs = { root: {}, input: {} };

        for (const key in rawAttrs) {
            console.log(key, rawAttrs[key]);
            if (key.startsWith("dg-")) result.root[key.slice(3)] = rawAttrs[key];
            else result.input[key] = rawAttrs[key];
        }

        return result;
    });

    defineOptions({
        inheritAttrs: false
    });
</script>

<style lang="sass" scoped>
    @use "@/style/global" as *

    .dfi
        position: relative

        &:focus-within &-label,  // 聚焦时上移标签
        &:has(input:not(:placeholder-shown)) &-label,  // 输入内容时上移标签
        &:has(input:-webkit-autofill) &-label,  // 自动填充时上移标签
        &:has(input:autofill) &-label
            top: 0.45rem
            transform: translateY(0)
            font-size: 0.75rem
            color: #5f6f8a   /* 非聚焦时柔和一点 */

        &-label
            z-index: 1
            position: absolute
            left: 1rem
            top: 50%
            transform: translateY(-50%)
            font-size: 1rem
            color: #7b8ba3
            pointer-events: none     /* 让鼠标穿透直接点到输入框 */
            transition: 0.2s cubic-bezier(0.2, 0.9, 0.4, 1.1)
            background: transparent

        $label: #{&-label}

        &:deep(.el-input)
            all: unset

        &:deep(.el-input__wrapper)
            all: unset
            position: relative
            display: block
            box-sizing: border-box
            border-radius: 16px
            box-shadow: 0 0 0 1.5px #cfdfed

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
            background: transparent

            &::placeholder
                color: transparent

        &:deep(.el-input__suffix)
            position: absolute
            right: 12px          // 根据你的内边距调整，原本内边距右侧为 1rem，这里可稍小
            top: 50%
            transform: translateY(-50%)
            display: inline-flex
            align-items: center
            pointer-events: auto  // 让后缀可点击（如果是图标按钮）
</style>

<style lang="sass">

    .dfi .el-input__wrapper
        transition: all 0.2s

    .el-form-item.is-error .dfi .el-input__wrapper
        border-radius: 16px !important
        box-shadow: 0 0 0 1.5px #f56c6c !important

    .el-form-item.is-error .dfi .el-input__wrapper:focus-within
        border-radius: 16px !important
        box-shadow: 0 0 0 1.5px #6c8eff !important
</style>
