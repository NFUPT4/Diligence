/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

import { ApplicationStatus, ApplicationType, CompensationType, LeaveType, MakeupPeriod } from "@/types/common";


/**
 * @file schemas.d.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/13 19:27
 * @desc 定义API接口的请求和响应数据结构
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */

export interface AccountInfo {
    employeeId: number;
    empNo: string;
    name: string;
    role: number;
    deptId: number;
    deptName: string;
    enable: boolean;
}

export interface LocationInfo {
    id: number;
    longitude: number;
    latitude: number;
    radius: number;
    name: string;
    address: string;
}

export type UserInfo = AccountInfo;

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

export interface RawMonthlyAttendanceDetailInfo {
    date: string;
    clockTime: string;
    status: RawTodayAttendanceStatusItem[];
}

export interface MonthlyAttendanceDetailInfo {
    date: string;
    clockTime: Date;
    status: TodayAttendanceStatusItem[];
}

// ==================== 申请相关 ====================

export interface ApplicationItem {
    appId: number;
    appType: ApplicationType;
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

export interface PendingApprovalItem {
    appId: number;
    applicantName: string;
    appType: number;
    createTime: string;
}

// ====================  其它  ====================

export interface NoticesItem {
    id: number;
    title: string;
    publishTime: string;
}
