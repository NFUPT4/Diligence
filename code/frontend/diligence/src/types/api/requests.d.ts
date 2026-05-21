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

import { ApplicationType, CompensationType, LeaveType, MakeupPeriod, RoleType, StatusType } from "@/types/common";
import {
    MonthlyAttendanceDetailQuery,
    LocationInfoQuery,
    AccountListQuery,
    NoticesQuery
} from "@/types/api/parameters";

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
    };
}

export type EmptyRequest = HttpRequest<null>;

// ==================== 认证相关 ====================

/** @interface LoginData
 *
 * @summary 登录请求参数接口
 *
 * @property {string} empNo 员工工号
 * @property {string} password 密码明文
 * */
export interface LoginData {
    empNo: string;
    password: string;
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
    appType: ApplicationType;
    startTime: string; // ISO datetime string
    endTime: string;
    reason: string;
    attachmentUrl?: string;
    details: {
        leaveType?: LeaveType;
        compensation?: CompensationType;
        fieldworkLocation?: string;
        makeupDate?: string;
        makeupPeriod?: MakeupPeriod;
    };
}

export type ApplicationCreateRequest = HttpRequestWithData<ApplicationCreateData>;

// ==================== 账号相关 ====================

export interface AccountListRequest extends HttpRequest<null> {
    query: AccountListQuery;
}

export interface AccountCreateData {
    empNo: string;
    name: string;
    role: RoleType;
    deptId: number;
    password?: string; // 可选，后端可使用默认密码
}

export type AccountCreateRequest = HttpRequestWithData<AccountCreateData>;

export interface AccountUpdateData {
    name?: string;
    role?: RoleType;
    deptId?: number;
    status?: StatusType;
}

export type AccountUpdateRequest = HttpRequestWithData<AccountUpdateData>;

export type ResetPasswordRequest = HttpRequest<null>;

export type ToggleStatusRequest = HttpRequestWithData<{ status: StatusType }>;

// ====================  其它  ======================

export interface LocationInfoRequest extends HttpRequest<null> {
    query: LocationInfoQuery;
}

export type UploadRequest = HttpRequestWithData<FormData>;

export interface NoticesReqeust extends HttpRequest<null> {
    query: NoticesQuery;
}
