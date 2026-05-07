<!--
  - Copyright (c) 2026 NFUPT4. All rights reserved.
  - This source code is licensed under the CC BY-NC-SA
  - (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
  - This software is protected by copyright law. Reproduction, distribution, or use for commercial
  - purposes is prohibited without the organization's permission. If you have any questions or require
  - permission, please contact NFUPT4 https://gitee.com/nfupt4.
  -->

<template>
    <dg-page-frame :title="$t(LOCAL('title'))">
        <template #breadcrumb>
            <el-breadcrumb-item>
                {{ $t("common.link.attendance-application") }}
            </el-breadcrumb-item>
        </template>

        <template #left>
            <dac-left />
        </template>

        <template #right>
            <dac-right />
        </template>
    </dg-page-frame>
</template>

<script lang="ts" setup>
    /**
     * @file DgApplicationCreate.vue
     * @author edocsitahw
     * @version 1.1
     * @date 2026/05/07 12:47
     * @desc 考勤审批页面
     * @copyright CC BY-NC-SA
     * */
    import DgPageFrame from "@/components/DgPageFrame.vue";
    import DacLeft from "@/views/application/DacLeft.vue";
    import DacRight from "@/views/application/DacRight.vue";

    import useAppCreate from "./common";

    /* state */
    const { LOCAL } = useAppCreate();

</script>

<style lang="sass" scoped></style>
