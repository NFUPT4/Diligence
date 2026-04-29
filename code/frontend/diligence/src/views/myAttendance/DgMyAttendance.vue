<!--
  - Copyright (c) 2026 NFUPT4. All rights reserved.
  - This source code is licensed under the CC BY-NC-SA
  - (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
  - This software is protected by copyright law. Reproduction, distribution, or use for commercial
  - purposes is prohibited without the organization's permission. If you have any questions or require
  - permission, please contact NFUPT4 https://gitee.com/nfupt4.
  -->

<template>
    <div class="dg-personal-attendance dpa">
        <div class="dpa-header">
            <h1>{{ $t(LOCAL("title")) }}</h1>

            <el-breadcrumb separator="/">
                <el-breadcrumb-item to="/">
                    {{ $t("common.link.home") }}
                </el-breadcrumb-item>

                <el-breadcrumb-item to="/my-attendance">
                    {{ $t("common.link.my-attendance") }}
                </el-breadcrumb-item>
            </el-breadcrumb>
        </div>

        <div class="dpa-stats"> </div>
    </div>
</template>

<script lang="ts" setup>
    /**
     * @file DgMyAttendance.vue
     * @author edocsitahw
     * @version 1.1
     * @date 2026/04/28 22:42
     * @desc 我的考勤页面
     * @copyright CC BY-NC-SA
     * */
    import { ref, reactive, computed, watch } from "vue";
    import type { Ref, Reactive, PropType } from "vue";
    import { useAsyncState } from "@vueuse/core";
    import { reportApi } from "@/api";

    /* state */

    const { state: statistics } = useAsyncState(reportApi.getPersonalStatistics, null, { immediate: true });

    const { state: attendances } = useAsyncState(reportApi.getPersonalReport, null, { immediate: true });

    /* methods */

    const LOCAL = (key: string, type: string = "template") => `my-attendance.${type}.${key}`;
</script>

<style lang="sass" scoped></style>
