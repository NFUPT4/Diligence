/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */


/**
 * @file parameters.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/13 19:50
 * @desc 定义API查询参数的类型
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */

export interface PaginatedParams {
    page: number;
    size: number;
}

// ==================== 报表相关 ====================

export interface MonthlyAttendanceDetailQuery {
    empNo?: string;
    startTime: string;
    endTime: string;
}

// ==================== 账号相关 ====================

type ExcludeRoleBitsMark = number;

export interface AccountListQuery extends PaginatedParams {
    mark: ExcludeRoleBitsMark;
    keyword: string;
}

// ==================== 申请相关 ====================

export type PendingApprovalListQuery = PaginatedParams;

// ====================  其它  ======================

export interface LocationInfoQuery {
    locationId: number;
}

export interface LocationListQuery extends PaginatedParams {

}

export type NoticesQuery = PaginatedParams;
