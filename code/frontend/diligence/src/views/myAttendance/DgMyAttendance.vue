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
        <!-- 主体内容 -->
        <main class="dpa-main">
            <!-- 头部 -->
            <div class="dpa-main-header">
                <h1 class="dpa-main-header-title">{{ $t(LOCAL("title")) }}</h1>

                <el-breadcrumb
                    class="dpa-main-header-breadcrumb"
                    separator="/">
                    <el-breadcrumb-item to="/">
                        {{ $t("common.link.home") }}
                    </el-breadcrumb-item>

                    <el-breadcrumb-item to="/my-attendance">
                        {{ $t("common.link.my-attendance") }}
                    </el-breadcrumb-item>
                </el-breadcrumb>
            </div>

            <!-- 双栏布局 -->
            <div class="dpa-main-content">
                <!-- 左侧 -->
                <div class="dpa-main-content-left">
                    <!-- 日历 -->
                    <dg-calendar
                        :title="$t(LOCAL('calendar'))"
                        v-model="currentDate"
                        :cell-class="getCellClass">
                        <template #cell="{ data }">
                            {{ data?.day }}

                            <!--                                <span v-if="data.inWeek < 6" class="dpa-main-content-left-dot">●</span>-->
                        </template>

                        <template #footer>
                            <div class="dpa-main-content-left-footer">
                                <span class="dpa-main-content-left-footer-desc">{{ $t(LOCAL("complete")) }}</span>

                                <div class="dpa-main-content-left-footer-bar" />

                                <span class="dpa-main-content-left-footer-desc">{{ $t(LOCAL("absent")) }}</span>
                            </div>
                        </template>
                    </dg-calendar>

                    <!-- 明细 -->
                    <dg-panel class="dpa-main-content-left-detail dmcld">
                        <template #title>
                            <h3 class="dmcld-title"><i class="fas fa-list-ul" />{{ $t(LOCAL("clock-details")) }}</h3>
                        </template>

                        <template #badge>
                            <i18n-t
                                style="font-size: 0.7rem"
                                :keypath="LOCAL('recent-time')"
                                tag="span">
                                <template #time> 30 </template>
                            </i18n-t>
                        </template>

                        <div
                            class="dmcld-record"
                            ref="recordRef">
                            <div class="dmcld-record-header">
                                <span class="dmcld-record-cell">{{ $t(LOCAL("date")) }}</span>

                                <span class="dmcld-record-cell">{{ $t(LOCAL("detail")) }}</span>

                                <span class="dmcld-record-cell">{{ $t(LOCAL("clock-rate")) }}</span>
                            </div>

                            <div
                                class="dmcld-record-row"
                                v-for="(item, index) in attendances?.datas || []"
                                :key="index">
                                <div class="dmcld-record-cell">{{ item.date }}</div>

                                <div class="dmcld-record-cell">
                                    <div class="dmcld-record-detail">
                                        <span
                                            class="dmcld-record-detail-item"
                                            v-for="(state, index) in item.status"
                                            :class="{ [stateKey(state.state)]: true }"
                                            :key="index"
                                            >{{ state.name }} | {{ state.startTime.toLocaleTimeString() }} -
                                            {{ state.endTime?.toLocaleTimeString() || "--" }}</span
                                        >
                                    </div>
                                </div>

                                <div class="dmcld-record-cell">{{ calcuClockRate(item) }}</div>
                            </div>
                        </div>
                    </dg-panel>
                </div>

                <!-- 右侧 -->
                <div class="dpa-main-content-right">
                    <!-- 打卡 -->
                    <dg-reviews />
                </div>
            </div>
        </main>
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
     * @todo: js动态调整打卡明细详情宽度
     * @todo: 增加骨架屏
     * @todo: 在日历脚注添加未来色图例说明
     * @todo: 智能打卡完成样式修正
     * @todo: 待考勤申请实现后在右侧添加考勤申请卡片
     * @todo: 添加移动端底部导航栏
     * */
    import DgReviews from "@/views/home/panel/DgReviews.vue";
    import DgCalendar from "@/components/DgCalendar.vue";
    import DgPanel from "@/components/DgPanel.vue";

    import { Nullable, PersonalReportInfo, StatusType } from "@/types/common";
    import { computed, ref, reactive, watch } from "vue";
    import useClockStore from "@/stores/clock.store";
//    import useSizeStore from "@/stores/size.store";
    import { useAsyncState } from "@vueuse/core";
//    import { storeToRefs } from "pinia";
    import { reportApi } from "@/api";

    interface DgCalendarModel {
        year: number;
        month: number;
        day: number;
        date: Date;
    }

    /* state */
    const clockStore = useClockStore();

    const recordRef = ref<Nullable<HTMLDivElement>>(null);

    let currentDate: DgCalendarModel = reactive(
        (() => {
            const now = new Date();

            return {
                year: now.getFullYear(),
                month: now.getMonth(),
                day: now.getDate(),
                date: now
            };
        })()
    );

    const { state: attendances, execute: attendancesExecute } = useAsyncState(
        async () => {
            // 该天月首
            const firstDay = new Date(currentDate.year, currentDate.month, 1);
            // 该天月末
            const lastDay = new Date(currentDate.year, currentDate.month + 1, 0);

            return reportApi.getPersonalReport({
                startTime: firstDay,
                endTime: lastDay
            });
        },
        null,
        { immediate: true }
    );

    /* computed */

    const attendanceMap = computed(() => {
        const map = new Map<string, PersonalReportInfo>();

        if (attendances.value) attendances.value.datas.forEach(item => map.set(dateKey(item.date), item));

        return map;
    });

    /* methods */

    const LOCAL = (key: string, type: string = "template") => `my-attendance.${type}.${key}`;

    function dateKey(date: Date): string;
    function dateKey(date: string): string;
    function dateKey(date: Date | string): string {
        if (typeof date === "string") date = new Date(date);

        return date.toLocaleDateString();
    }

    const handleCellClick = (data: DgCalendarModel) => {
        const info = attendanceMap.value.get(dateKey(data.date));

        if (info) {
        }
    };

    const getCellClass = (idx: number, data: { data: DgCalendarModel & { inWeek: number } } | {}) => {
        const result = [];

        if ("data" in data) {
            const info = attendanceMap.value.get(dateKey(data.data.date));

            if (info) {
                const statis = clockStore.statisticalDaily(info.status);

                if (statis.total === 0) result.push("dpa-main-content-left-cell-empty");
                else if (statis.past === 0) result.push("dpa-main-content-left-cell-future");
                else result.push(`dpa-main-content-left-cell-${Math.round((statis.complete / statis.past) * 100)}`);
            }

            const now = new Date();

            if (
                data.data.year === now.getFullYear() &&
                data.data.month === now.getMonth() + 1 &&
                data.data.day === now.getDate()
            )
                result.push("today");
        } else result.push("other-month");

        return result;
    };

    const calcuClockRate = (info: PersonalReportInfo) => {
        const statis = clockStore.statisticalDaily(info.status);

        if (statis.total === 0 || statis.past === 0) return "--";

        return `${Math.round((statis.complete / statis.total) * 100)}%`;
    };

    // 获取状态对应的样式键
    const stateKey = (state: StatusType): "absent" | "special" | "current" | "future" | "normal" | "unknown" => {
        switch (state) {
            case StatusType.ABSENT:
                return "absent";
            case StatusType.LATE:
            case StatusType.VACATION:
                return "special";
            case StatusType.CURRENT:
                return "current";
            case StatusType.FUTURE:
                return "future";
            case StatusType.NORMAL:
                return "normal";
            default:
                return "unknown";
        }
    };

    /* watch */
    let lastDate: Nullable<Date> = currentDate.date;
    watch(
        currentDate,
        newVal => {
            if (!newVal) return;

            if (lastDate) {
                if (newVal.date.getMonth() !== lastDate.getMonth()) attendancesExecute();

                if (newVal.date !== lastDate) handleCellClick(newVal);
            } else attendancesExecute();

            lastDate = newVal.date;
        },
        { deep: true }
    );
</script>

<style lang="sass" scoped>
    @use "@/style/global" as *
    @use "sass:math" as math

    .dpa
        display: flex
        flex-direction: column
        min-height: 100%
        width: 100%
        align-items: center
        background: #f1f5f9

        &-main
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

            &-content
                display: grid
                grid-template-columns: 1fr 360px
                gap: 28px

                +mobile()
                    grid-template-columns: 1fr

                &-left
                    display: flex
                    flex-direction: column
                    gap: 28px

                    :deep(.other-month)
                        background-color: transparent

                    @for $i from 0 through 100
                        $percent: math.div($i, 100)

                        :deep(.dpa-main-content-left-cell-#{$i})
                            background-color: rgba(255 * (1 - $percent), 255 * $percent, 0, 0.1)

                        :deep(.dpa-main-content-left-cell-future)
                            background-color: rgba(112, 112, 112, 0.15)

                    :deep(.today)
                        border: 2px solid #749aed

                    &-dot
                        font-size: 0.6rem
                        margin-top: 2px

                    &-footer
                        width: 100%
                        display: flex
                        justify-content: center
                        align-items: center
                        margin-top: 24px
                        gap: 12px

                        &-desc
                            font-size: 0.8rem
                            color: #5b6e8c

                        &-bar
                            width: 25%
                            height: 10px
                            background: linear-gradient(to right, rgba(0, 255, 0, 0.1), rgba(255, 0, 0, 0.1))

    .dmcld
        box-sizing: border-box
        background: white
        border-radius: 32px
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.02)
        border: 1px solid #ecfdf5
        overflow: hidden
        transition: all 0.2s

        &-record
            padding: 0 20px

            &-header, &-row
                display: grid
                //grid-template-columns: auto 1fr auto   /* 初始占位，JS会动态覆盖 */
                grid-template-columns: minmax(80px, auto) minmax(0, 1fr) minmax(60px, auto)
                gap: 12px
                align-items: center

            &-header
                padding-bottom: 12px
                border-bottom: 1px solid #f0f2f5
                font-weight: 600
                color: #5b6e8c
                font-size: 0.85rem

            $cellClass: #{&-cell}

            &-row
                padding: 12px 0
                border-bottom: 1px solid #f0f2f5

                & #{remove-all-spaces($cellClass)}
                    &:first-child
                        white-space: nowrap

                    &:last-child
                        text-align: right
                        font-family: monospace
                        font-weight: 500

            &-detail
                display: flex
                flex-wrap: nowrap
                gap: 8px
                align-items: center
                overflow-x: auto
                scrollbar-width: thin
                padding-bottom: 4px
                scroll-behavior: smooth

                &::-webkit-scrollbar
                    width: 6px

                &::-webkit-scrollbar-track
                    background: #f1f1f1
                    border-radius: 3px

                &::-webkit-scrollbar-thumb
                    background: #c1c1c1
                    border-radius: 3px

                &-item
                    background-color: #eef2ff
                    padding: 4px 12px
                    border-radius: 24px
                    white-space: nowrap
                    font-size: 0.75rem
                    font-weight: 500
                    color: #1e40af
                    border: 1px solid #cbd5e1
                    flex-shrink: 0

                    @mixin bg-color-opacity($color, $opacity)
                        background-color: color-mix(in srgb, var(#{$color}) #{$opacity}, transparent)

                    &.absent
                        +bg-color-opacity(--clock-status-absent, 20%)
                    &.special
                        +bg-color-opacity(--clock-status-special, 20%)
                    &.current
                        +bg-color-opacity(--clock-status-current, 20%)
                    &.future
                        +bg-color-opacity(--clock-status-future, 20%)
                    &.normal
                        +bg-color-opacity(--primary-color, 20%)
                    &.unknown
                        +bg-color-opacity(--clock-status-unknown, 20%)
</style>
