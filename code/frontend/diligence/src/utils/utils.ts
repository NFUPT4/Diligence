/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file utils.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/04/13 21:47
 * @desc 定义一些零散的工具函数
 * @copyrigh-t CC BY-NC-SA 2026. All rights reserved.
 * */

import type { Optional } from "@/types/common";

/**
 * @summary 生成字符串哈希
 *
 * @desc 生成字符串的哈希值，使用 sha256 算法
 *
 * @param {string} str 要生成哈希的字符串
 *
 * @return {string} 哈希值
 * */
export async function hash(str: string): Promise<string> {
    const msgBuf = new TextEncoder().encode(str);

    const hashBuf = await crypto.subtle.digest("SHA-256", msgBuf);

    const hashArray = Array.from(new Uint8Array(hashBuf));

    return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

export function timeStampToTime(timestamp: string): Date {
    return new Date(parseInt(timestamp, 10));
}

export function randomChoice<T>(arr: T[]): Optional<T> {
    return arr[Math.floor(Math.random() * arr.length)];
}

export function randomBoolean(): boolean {
    return Math.random() < 0.5;
}

export function randomTodayTime(): Date {
    return new Date(new Date().setHours(0, 0, 0, 0) + Math.random() * 24 * 60 * 60 * 1000);
}

export function timeOffset(time: Date, offsetMs: number) {
    return new Date(time.getTime() + offsetMs);
}

/**
 * @summary 生成随机时间段
 * @desc 生成 n 个随机时间段，每个时间段的长度随机，且相邻时间段间隔随机。
 *
 * @param {Date} start 开始时间
 * @param {Date} end 结束时间
 * @param {number} n 时间段数量
 *
 * @return {Array<{start: Date, end: Date}>} 随机时间段数组
 * */
export function genRandomDatePairs(start: Date, end: Date, n: number): Array<{ start: Date; end: Date }> {
    if (n <= 0) return [];

    if (start >= end) throw new Error("start date should be earlier than end date");

    const totalMs = end.getTime() - start.getTime();

    const segmentsCount = 2 * n + 1;

    const randomValues = [];

    let sumRandom = 0;

    for (let i = 0; i < segmentsCount; i++) {
        const val = Math.random() * 0.9 + 0.1;

        randomValues.push(val);

        sumRandom += val;
    }

    const actualDurations = randomValues.map(v => (v / sumRandom) * totalMs);

    const gaps: number[] = actualDurations.slice(0, n + 1);
    const durations: number[] = actualDurations.slice(n + 1);

    const result: { start: Date; end: Date }[] = [];

    let cursor = start.getTime();

    for (let i = 0; i < n; i++) {
        cursor += gaps[i]!;

        const segmentStart = new Date(cursor);

        cursor += durations[i]!;

        const segmentEnd = new Date(cursor);

        result.push({ start: segmentStart, end: segmentEnd });
    }

    return result;
}

type TimeDiffResult = { day: number; hour: number; minute: number; second: number };
export function calcTimeDiff(stamp: number): TimeDiffResult;
export function calcTimeDiff(startTime: Date, endTime: Date): TimeDiffResult;
export function calcTimeDiff(stampOrStartTime: number | Date, endTime?: Date): TimeDiffResult {
    const diff =
        typeof stampOrStartTime === "number" ? stampOrStartTime : stampOrStartTime.getTime() - endTime!.getTime();

    return {
        day: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hour: Math.floor(diff / (1000 * 60 * 60)) % 24,
        minute: Math.floor(diff / (1000 * 60)) % 60,
        second: Math.floor(diff / 1000) % 60
    };
}


// eslint-disable-next-line
export interface IFunctionId {}

type FunctionId = keyof IFunctionId;

const FUCN_UNIQUE_ID_MAP = new Map<FunctionId, number>();

/**
 * @summary 获取函数的唯一标识符
 * @desc 获取函数的唯一标识符，如果函数没有标识符，则自动生成一个。
 *
 * @typeParam T 要获取唯一标识符的函数类型
 *
 * @param {T} fn 要获取唯一标识符的函数
 * @param {IFunctionId} id 标识符的类型
 *
 * @return {symbol} 唯一标识符
 * */
export function getFunctionUniqueId<T extends object>(
    fn: T extends (...args: infer P) => infer R ? (...args: P) => R : T,
    id: IFunctionId
): symbol {
    const def = (count: number) => {
        Object.defineProperty(fn, id, {
            value: Symbol(`${id}_${count}`),
            enumerable: false,
            configurable: false,
            writable: false
        });
        FUCN_UNIQUE_ID_MAP.set(id, count + 1);
    };

    if (!fn.hasOwnProperty(id))
        if (FUCN_UNIQUE_ID_MAP.has(id)) def(FUCN_UNIQUE_ID_MAP.get(id)!);
        else def(0);

    return (fn as typeof fn & { [id]: symbol })[id]!;
}


/**
 * @summary 计算两经纬度之间的距离
 * @desc 计算两经纬度之间的距离，单位：米
 *
 * @param {number} lng1 第一个经度
 * @param {number} lat1 第一个纬度
 * @param {number} lng2 第二个经度
 * @param {number} lat2 第二个纬度
 *
 * @return {number} 距离，单位：米
 * */
export function haversine(lng1: number, lat1: number, lng2: number, lat2: number) {
    const radius = 6371e3;  // 地球平均半径，单位：米

    const radLat1 = Math.PI * lat1 / 180;
    const radLat2 = Math.PI * lat2 / 180;
    const deltaLat = Math.PI * (lat2 - lat1) / 180;
    const deltaLng = Math.PI * (lng2 - lng1) / 180;

    const a = Math.pow(Math.sin(deltaLat / 2), 2) + Math.cos(radLat1) * Math.cos(radLat2) * Math.pow(Math.sin(deltaLng / 2), 2);

    return 2 * radius * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}


/**
 * @summary 根据枚举值到权重的映射，随机生成枚举值
 *
 * @param enumObj 枚举对象
 * @param weightMap 部分或完整的枚举值→权重映射，未指定的成员权重为0
 * @returns 随机枚举值
 */
export function randomEnumByWeightMap<T extends Record<string, string | number>>(
    enumObj: T,
    weightMap: Partial<Record<T[keyof T], number>>
): T[keyof T] {
    const keys = Object.keys(enumObj).filter(k => isNaN(Number(k)));
    const values = keys.map(k => enumObj[k]) as T[keyof T][];

    const candidates: { value: T[keyof T]; weight: number }[] = [];
    let totalWeight = 0;

    for (const val of values) {
        const w = weightMap[val] || 0;

        if (w > 0) {
            candidates.push({ value: val, weight: w });
            totalWeight += w;
        }
    }

    if (candidates.length === 0)
        throw new Error('所有枚举成员的权重均为0，无法生成随机值');

    let rand = Math.random() * totalWeight;
    let cum = 0;

    for (const { value, weight } of candidates) {
        cum += weight;
        if (rand < cum) return value;
    }

    return candidates[candidates.length - 1]!.value;
}

