<!--
  - Copyright (c) 2026 NFUPT4. All rights reserved.
  - This source code is licensed under the CC BY-NC-SA
  - (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
  - This software is protected by copyright law. Reproduction, distribution, or use for commercial
  - purposes is prohibited without the organization's permission. If you have any questions or require
  - permission, please contact NFUPT4 https://gitee.com/nfupt4.
  -->

<template>
    <div class="dg-search ds">
        <el-autocomplete v-bind="$attrs">
            <template
                v-for="(_, slotName) in $slots"
                :key="slotName"
                #[slotName]="slotProps">
                <slot
                    :name="slotName"
                    v-bind="slotProps" />
            </template>
        </el-autocomplete>
    </div>
</template>

<script lang="ts" setup>
    /**
     * @file DgSearch.vue
     * @author edocsitahw
     * @version 1.1
     * @date 2026/05/13 19:01
     * @desc 搜索组件
     * @copyright CC BY-NC-SA
     * */
    defineOptions({
        inheritAttrs: false
    });
</script>

<style lang="sass" scoped>

    .ds


</style>
