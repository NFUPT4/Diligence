/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file responses.d.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/13 19:27
 * @desc 定义API返回的类型
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */

import {
    RawMonthlyAttendanceDetailInfo,
    RawDailyAttendanceStatusItem,
    MonthlyAttendanceDetailInfo,
    DailyAttendanceStatusItem,
    PendingApprovalItem,
    ApplicationItem,
    LocationInfo,
    AccountInfo,
    NoticesItem,
    UserInfo
} from "./schemas.d";

/**
 * HTTP响应接口
 * @interface HttpResponse
 * @template T 响应数据类型
 * @description 标准API响应格式
 * @property {number} code - HTTP状态码
 * @property {string} msg - 响应消息
 * @property {T} data - 响应数据
 * @property {boolean} success - 请求是否成功
 */
export interface HttpResponse<T = unknown> {
    code: number;
    msg: string;
    data?: T;
}

export interface PaginatedResult<T = unknown> {
    list: T[];
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
}

// ==================== 失败响应 ====================

interface ErrorResponse<C, M> extends HttpResponse<null> {
    code: C;
    msg: M;
}

export type UsernameOrPasswordErrorResponse = ErrorResponse<401, "用户名或密码错误">;

export type UnauthorizedResponse = ErrorResponse<401, "请先登录">;

export type UserNotExistsResponse = ErrorResponse<404, "用户不存在">;

export type LocationNotExistsResponse = ErrorResponse<404, "位置信息不存在">;

export type ParamsErrorResponse = ErrorResponse<400, "参数错误">;

export type AccountBanResponse = ErrorResponse<403, "账号已被禁用">;

// ==================== 认证相关 ====================

/** @interface LoginResult
 *
 * @summary 登录响应参数接口
 *
 * @property {string} token 登录令牌
 * @property {UserInfo} userInfo 用户信息
 * */
export interface LoginResult {
    token: string;
    userInfo: UserInfo;
}

export type LoginResponse = HttpResponse<LoginResult>;

// ==================== 用户相关 ====================

/** @interface FetchUserInfoResult
 *
 * @summary 获取用户信息响应参数接口
 *
 * @see UserInfo
 * */
export type FetchUserInfoResult = UserInfo;

export type FetchUserInfoResponse = HttpResponse<FetchUserInfoResult>;

// ==================== 报表相关 ====================

/** @interface RawTodayAttendanceStatusResult
 *
 * @summary 未经处理的今日状态响应参数接口
 *
 * @property {RawDailyAttendanceStatusItem[]} status 今日状态列表
 * */
export interface RawTodayAttendanceStatusResult {
    status: RawDailyAttendanceStatusItem[];
}

/** @interface TodayAttendanceStatusResult
 *
 * @summary 经过js格式处理的今日状态响应参数接口
 *
 * @property {DailyAttendanceStatusItem[]} status 今日状态列表
 * */
export interface TodayAttendanceStatusResult {
    status: DailyAttendanceStatusItem[];
}

export type TodayAttendanceStatusResponse = HttpResponse<TodayAttendanceStatusResult>;

export interface RawMonthlyAttendanceDetailResult {
    datas: RawMonthlyAttendanceDetailInfo[];
}

export interface MonthlyAttendanceDetailResult {
    datas: MonthlyAttendanceDetailInfo[];
}

export type MonthlyAttendanceDetailResponse = HttpResponse<MonthlyAttendanceDetailResult>;

// ==================== 统计相关 ====================

/** @interface AttendanceRateResult
 *
 * @summary 考勤率响应参数接口
 *
 * @property {number} personalRate 个人考勤率
 * @property {number} deptAvgRate 部门平均考勤率
 * */
export interface AttendanceRateResult {
    personalRate: number;
    deptAvgRate: number;
}

export type AttendanceRateResponse = HttpResponse<AttendanceRateResult>;

export interface GetMonthlyTrendResult {
    dates: string[];
    rates: number[];
}

export type GetMonthlyTrendResponse = HttpResponse<GetMonthlyTrendResult>;

// ==================== 申请相关 ====================

export type ApplicationCreateResult = ApplicationItem;

export type ApplicationCreateResponse = HttpResponse<ApplicationCreateResult>;

export type GetApplicationsResult = PaginatedResult<ApplicationItem>;

export type GetApplicationsResponse = HttpResponse<GetApplicationsResult>;

export type PendingApprovalListResult = PaginatedResult<PendingApprovalItem>;

export type PendingApprovalListResponse = HttpResponse<PendingApprovalListResult>;

// ==================== 账号相关 ====================

export type AccountListResult = PaginatedResult<AccountInfo>;

export type AccountListResponse = HttpResponse<AccountListResult>;


// ====================  其它  ====================

export type LocationInfoResult = LocationInfo;

export type LocationInfoResponse = HttpResponse<LocationInfoResult>;

export type LocationListResult = PaginatedResult<LocationInfo>;

export type LocationListResponse = HttpResponse<LocationListResult>;

export type UploadResult = string;

export type UploadResponse = HttpResponse<UploadResult>;

export type NoticesResult = PaginatedResult<NoticesItem>;

export type NoticesResponse = HttpResponse<NoticesResult>;
