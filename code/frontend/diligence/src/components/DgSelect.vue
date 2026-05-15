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
        class="dg-select ds"
        v-bind="attrs.root">
        <el-select v-bind="attrs.input">
            <template
                v-for="(_, slotName) in $slots"
                :key="slotName"
                #[slotName]="slotProps">
                <slot
                    :name="slotName"
                    v-bind="slotProps" />
            </template>
        </el-select>
    </div>
</template>

<script lang="ts" setup>
    /**
     * @file DgSelect.vue
     * @author edocsitahw
     * @version 1.1
     * @date 2026/05/07 21:36
     * @desc
     * @copyright CC BY-NC-SA
     * */
    import { computed, useAttrs } from "vue";

    interface Attrs {
        root: Record<string, any>;
        input: Record<string, any>;
    }

    const rawAttrs = useAttrs();

    const attrs = computed<Attrs>(() => {
        const result: Attrs = { root: {}, input: {} };

        for (const key in rawAttrs)
            if (key.startsWith("dg-")) result.root[key.slice(3)] = rawAttrs[key];
            else result.input[key] = rawAttrs[key];

        return result;
    });

    defineOptions({
        inheritAttrs: false
    });
</script>

<style lang="sass" scoped>

    .ds
        width: 100%

        @mixin dg-select-style()
            width: 100%
            border-radius: 24px
            font-family: 'Inter', sans-serif
            font-size: 0.9rem
            outline: none
            transition: 0.2s
            background: white

            &:focus
                border-color: #2d6a4f

        :deep(.el-select)
            @include dg-select-style()
            padding: 8px 0
            border: 1.5px solid #cfdfed

        :deep(.el-select__wrapper)
            @include dg-select-style()
            box-shadow: none
</style>
