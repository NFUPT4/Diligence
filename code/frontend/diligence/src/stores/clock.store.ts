/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file clock.store.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/04/22 16:21
 * @desc 打卡相关的状态管理
 * @copyrigh-t CC BY-NC-SA 2026. All rights reserved.
 * */
import type { DailyAttendanceStatusItem } from "@/types/api";
import { type ComputedRef, computed } from "vue";
import { ClockStateType } from "@/types/common";
import type { Nullable } from "@/types/common";
import { useAsyncState } from "@vueuse/core";
import { defineStore } from 'pinia';
import { reportApi } from "@/api";
import { cache } from "@/utils";


export interface DailyStat {
    miss: number;      // 缺卡次数
    late: number;      // 迟到次数
    past: number;      // 已过次数
    total: number;     // 总次数
    complete: number;  // 完成次数
}


export const useClockStore = defineStore('clock', () => {
    /* state */

    // 今日打卡状态结果
    const { state: todayStatus, isLoading: todayStatusLoading, execute: todayStatusExecute } = useAsyncState(reportApi.getTodayStatus, null, { immediate: true });

    /* computed */

    // 即将到来或结束的打卡信息
    const recentClockInfo: ComputedRef<
        Nullable<{
            idx: number; // 打卡索引
            gap: number; // 当前时间距离下次打卡时间的间隔
            inSegment: boolean; // 是否在打卡时间段内
        }>
    > = computed(() => {
        if (!todayStatus.value) return null;

        const now = new Date();

        for (let i = 0; i < todayStatus.value.status.length; i++) {
            const current = todayStatus.value.status[i]!;

            if (current.state === ClockStateType.CURRENT || current.state === ClockStateType.FUTURE)
                return { idx: i, gap: current.startTime.getTime() - now.getTime(), inSegment: current.state === ClockStateType.CURRENT };
        }

        return { idx: -1, gap: 0, inSegment: false };
    });

    // 即将到来的或即将结束的打卡
    const recentClock: ComputedRef<Nullable<DailyAttendanceStatusItem>> = computed(() => {
        if (!todayStatus.value || !recentClockInfo.value) return null;

        return todayStatus.value.status[recentClockInfo.value?.idx ?? -1] || null;
    });

    // 打卡统计信息
    const checkInStat: ComputedRef<Nullable<DailyStat>> = computed(() => {
        if (!todayStatus.value) return null;

        return statisticalDaily(todayStatus.value.status);
    });


    /* methods */

    function _statisticalDaily(daily: DailyAttendanceStatusItem[]): DailyStat {
        const result = { miss: 0, late: 0, past: 0, total: daily.length, complete: 0 };

        for (const item of daily) {
            if (item.state !== ClockStateType.CURRENT && item.state !== ClockStateType.FUTURE)
                result.past++;

            switch (item.state) {
                case ClockStateType.NORMAL:
                    result.complete++;
                    break;
                case ClockStateType.LATE:
                    result.late++;
                    break;
                case ClockStateType.ABSENT:
                    result.miss++;
                    break;
                default:
                    break;
            }
        }

        return result;
    }

    const reloadTodayStatus = () => todayStatusExecute();

    const statisticalDaily: typeof _statisticalDaily = cache()(_statisticalDaily);

    return {
        todayStatus,
        recentClockInfo,
        checkInStat,
        recentClock,
        todayStatusLoading,
        statisticalDaily,
        reloadTodayStatus
    };
});


export default useClockStore;
