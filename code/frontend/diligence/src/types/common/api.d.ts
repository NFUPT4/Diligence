/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file api.d.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/04/14 11:28
 * @desc api相关接口类型定义
 * @copyrigh-t CC BY-NC-SA 2026. All rights reserved.
 * */

import { Nullable } from "@/types/common/utils";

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
    data: T;
}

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

export interface UserInfo {
    employeeId: number;
    empNo: string;
    name: string;
    role: number;
    deptId: number;
    deptName: string;
}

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

// ==================== 用户相关 ====================


/** @interface FetchUserInfoResult
 *
 * @summary 获取用户信息响应参数接口
 *
 * @see UserInfo
 * */
export type FetchUserInfoResult = UserInfo;

// ==================== 报表相关 ====================


/** @interface TodayAttendanceStatusItemBase
 *
 * @summary 今日打卡状态列表项接口
 *
 * @property {number} locationId 考勤地点ID
 * @property {string} name 考勤地点名称
 * */
export interface TodayAttendanceStatusItemBase {
    locationId: number;
    name: string;
}

/** @interface RawTodayAttendanceStatusItem
 *
 * @summary 从服务器获取的未经js类型处理的今日打卡状态列表项接口
 *
 * @property {number} locationId 考勤地点ID
 * @property {string} name 考勤地点名称
 * @property {number} state 考勤状态
 * @property {string} startTime 开始时间
 * @property {string} endTime 结束时间
 * */
export interface RawTodayAttendanceStatusItem extends TodayAttendanceStatusItemBase {
    state: number;
    startTime: string;
    endTime: string;
}


/** @interface TodayAttendanceStatusItem
 *
 * @summary 经过js类型处理的今日打卡状态列表项接口
 *
 * @property {number} locationId 考勤地点ID
 * @property {string} name 考勤地点名称
 * @property {StatusType} state 考勤状态
 * @property {Date} startTime 开始时间
 * @property {Date} endTime 结束时间
 * */
export interface TodayAttendanceStatusItem extends TodayAttendanceStatusItemBase {
    state: StatusType;
    startTime: Date;
    endTime: Date;
}

/** @interface RawTodayAttendanceStatusResult
 *
 * @summary 未经处理的今日状态响应参数接口
 *
 * @property {RawTodayAttendanceStatusItem[]} status 今日状态列表
 * */
export interface RawTodayAttendanceStatusResult {
    status: RawTodayAttendanceStatusItem[];
}

/** @interface TodayAttendanceStatusResult
 *
 * @summary 经过js格式处理的今日状态响应参数接口
 *
 * @property {TodayAttendanceStatusItem[]} status 今日状态列表
 * */
export interface TodayAttendanceStatusResult {
    status: TodayAttendanceStatusItem[];
}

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

// ====================  ====================

// ====================  ====================

// ====================  ====================


export interface LocationInfo {
    id: number;
    longitude: number;
    latitude: number;
    radius: number;
    name: string;
    address: string;
}

export type LocationInfoResult = LocationInfo;

export interface ClockData {
    longitude: number;
    latitude: number;
    locationId: number;
    time: string;
}


export interface PersonalReportData {
    startTime: Date;
    endTime: Date;
}


interface RawPersonalReportInfo {
    date: string;
    clockTime: string;
    status: RawTodayAttendanceStatusItem[];
}

interface PersonalReportInfo {
    date: string;
    clockTime: Date;
    status: TodayAttendanceStatusItem[]
}

export interface RawPersonalReportResult {
    datas: RawPersonalReportInfo[];
}

export interface PersonalReportResult {
    datas: PersonalReportInfo[];
}


export type PersonalStatisticsData = PersonalReportData;


export interface PersonalStatisticsResult {
    late: number;
    absent: number;
    vacation: number;
    clockDays: number;
}

export enum AppType {
    LEAVE,
    OVERTIME,
    FIELD_WORK,
    MAKEUP
}

export enum LeaveType {
    ANNUAL,
    SICK,
    PERSONAL
}

export enum CompensationType {
    MONEY,
    TIME_OFF
}

export enum MakeupPeriod {
    MORNING,
    AFTERNOON
}

export enum ApplicationStatus {
    PENDING, // 待审批
    APPROVED, // 已通过
    REJECTED, // 已驳回
    CANCELLED // 已撤销
}

// 提交申请请求参数
export interface SubmitApplicationData {
    type: AppType;
    startTime: string;      // ISO datetime string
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

// 申请记录项（列表项）
export interface MyApplicationItem {
    appId: number;
    appType: AppType;
    leaveType?: LeaveType;
    compensation?: CompensationType;
    fieldworkLocation?: string;
    makeupDate?: string;
    makeupPeriod?: MakeupPeriod;
    startTime: string;
    endTime: string;
    reason: string;
    attachmentUrl: string;
    status: ApplicationStatus;
    createTime: string;
}
