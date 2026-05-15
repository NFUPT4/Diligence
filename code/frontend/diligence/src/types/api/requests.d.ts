/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file requests.d.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/13 19:27
 * @desc 定义API请求的类型
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */

import {
    MonthlyAttendanceDetailQuery,
    LocationInfoQuery,
    AccountListQuery,
    NoticesQuery
} from "@/types/api/parameters";
import { ApplicationType, CompensationType, LeaveType, MakeupPeriod } from "@/types/common";


/** @interface HttpRequest
 *
 * @template T 请求参数类型
 *
 * @property {string} url 请求地址
 * @property {T} body 请求参数
 * @property {Record<string, unknown>} query 请求参数
 * @property {Record<string, string>} headers 请求头
 * @property {Record<string, unknown>} params 请求参数
 * */
export interface HttpRequest<T = unknown> {
    url: string;
    body: T;
    query: Record<string, unknown>;
    headers: Record<string, string>;
    params: Record<string, unknown>;
}

export interface HttpRequestWithData<T = unknown> extends HttpRequest<T> {
    body: {
        data: T;
    }
}

export type EmptyRequest = HttpRequest<null>;

// ==================== 认证相关 ====================

/** @interface LoginData
 *
 * @summary 登录请求参数接口
 *
 * @property {string} empNo 员工工号
 * @property {string} passwordHash 密码哈希值
 * */
export interface LoginData {
    empNo: string;
    passwordHash: string;
}

export type LoginRequest = HttpRequestWithData<LoginData>;

// ==================== 报表相关 ====================

export interface MonthlyAttendanceDetailRequest extends HttpRequest<null> {
    query: MonthlyAttendanceDetailQuery;
}

// ==================== 打卡相关 ====================

export interface ClockData {
    longitude: number;
    latitude: number;
    locationId: number;
    time: string;
}

export type ClockRequest = HttpRequestWithData<ClockData>;

// ==================== 申请相关 ====================

export interface ApplicationCreateData {
    type: ApplicationType;
    startTime: string; // ISO datetime string
    endTime: string;
    reason: string;
    attachmentUrl?: string;
    // 动态字段（根据 appType 决定）
    leaveType?: LeaveType;
    compensation?: CompensationType;
    fieldworkLocation?: string;
    makeupDate?: string;
    makeupPeriod?: MakeupPeriod;
}

export type ApplicationCreateRequest = HttpRequestWithData<ApplicationCreateData>;

// ==================== 账号相关 ====================

export interface AccountListRequest extends HttpRequest<null> {
    query: AccountListQuery;
}

// ====================  其它  ======================

export interface LocationInfoRequest extends HttpRequest<null> {
    query: LocationInfoQuery;
}

export type UploadRequest = HttpRequestWithData<FormData>;

export interface NoticesReqeust extends HttpRequest<null> {
    query: NoticesQuery;
}
