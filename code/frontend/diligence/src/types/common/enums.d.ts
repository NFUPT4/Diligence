/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file enums.d.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/12 13:55
 * @desc 各种枚举类型定义
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */

export enum ClockStateType {
    /** 正常 */
    NORMAL,
    /** 迟到 */
    LATE,
    /** 缺卡 */
    ABSENT,
    /** 请假 */
    VACATION,
    /** 当前 */
    CURRENT,
    /** 将来 */
    FUTURE
}


export enum StatusType {
    DISABLED,
    ENABLED
}


export enum ApplicationType {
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


export enum RoleType {
    EMPLOYEE,
    ADMIN,
    LEADER,
    HR
}


export enum RuleType {
    MULTI_SLOT, // 自定义多时段打卡
    TOTAL_HOURS // 满足总时长式打卡
}


export enum WorkSessionType {
    RUNING,
    NORMAL,
    ABSENCE,
    VACATION,
    EXCEPTION
}
