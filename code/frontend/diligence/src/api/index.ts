/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file index.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/04/27 10:30
 * @desc api封装
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
import type { AxiosProgressEvent } from "axios";
import { ClockStateType, StatusType } from "@/types/common";
import { http } from "@/utils/service";
import type {
    RawMonthlyAttendanceDetailResult,
    RawTodayAttendanceStatusResult,
    MonthlyAttendanceDetailResult,
    MonthlyAttendanceDetailQuery,
    TodayAttendanceStatusResult,
    PendingApprovalListResult,
    PendingApprovalListQuery,
    ApplicationCreateResult,
    GetMonthlyTrendResult,
    ApplicationCreateData,
    GetApplicationsResult,
    AttendanceRateResult,
    FetchUserInfoResult,
    LocationInfoResult,
    LocationInfoQuery,
    AccountListResult,
    AccountCreateData,
    AccountUpdateData,
    AccountListQuery,
    NoticesResult,
    UploadResult,
    NoticesQuery,
    AccountInfo,
    LoginResult,
    ClockData,
    LoginData
} from "@/types/api";


// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace authApi {
    export async function login(data: LoginData) {
        return await http.post<LoginResult>("/auth/login", { data });
    }
}

// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace userApi {
    export async function fetchUserInfo(): Promise<FetchUserInfoResult> {
        return await http.get<FetchUserInfoResult>("/user/info");
    }
}


// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace reportApi {
    /**
     * @summary 获取用户今日打卡状态
     *
     * @returns {HttpRequest<null> | TodayAttendanceStatusResult} 打卡状态结果或错误信息
     * */
    export async function getTodayStatus(): Promise<TodayAttendanceStatusResult> {
        const response = await http.get<RawTodayAttendanceStatusResult>("/report/user/today-attendance-status");

        return {
            status: response.status.map(item => ({
                ...item,
                state: item.state as ClockStateType,
                startTime: item.startTime ? new Date(item.startTime) : null,
                endTime: item.endTime ? new Date(item.endTime) : null
            }))
        } as TodayAttendanceStatusResult;
    }

    export async function getPersonalReport(data: MonthlyAttendanceDetailQuery): Promise<MonthlyAttendanceDetailResult> {
        const response = await http.get<RawMonthlyAttendanceDetailResult>("/report/user/monthly-attendance-detail", {
            params: {
                empNo: data.empNo,
                startTime: data.startTime,
                endTime: data.endTime
            }
        });

        return {
            datas: response.datas.map(item => ({
                ...item,
                status: item.status.map(state => ({
                    ...state,
                    startTime: state.startTime ? new Date(state.startTime) : null,
                    endTime: state.endTime ? new Date(state.endTime) : null
                })),
                clockTime: new Date(item.clockTime)
            }))
        } as MonthlyAttendanceDetailResult;
    }

    export async function getDepartmentReport(params: { deptId?: number; startDate: string; endDate: string }) {
        return await http.get<{
            list: any[];
            totalEmployees: number;
            avgRate: number;
            totalLate: number;
            totalAbsent: number;
        }>("/report/department", { params });
    }

    export async function exportDepartmentReport(params: any) {
        return await http.get<Blob>("/report/department/export", {
            params,
            responseType: "blob"
        });
    }

}

// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace statisticApi {
    /**
     * @summary 获取用户的本月考勤率
     *
     * @returns {HttpRequest<null> | AttendanceRateResult} 考勤率结果或错误信息
     * */
    export async function getAttendanceRate(): Promise<AttendanceRateResult> {
        return await http.get<AttendanceRateResult>("/statistic/user/attendance-rate");
    }

    export async function getMonthlyTrend() {
        return await http.get<GetMonthlyTrendResult>("/statistic/company/monthly-trend");
    }

}

// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace clockApi {
    export async function checkIn(data: ClockData) {
        return await http.post<boolean>("/clock/record", { data });
    }
}


// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace applicationApi {
    export async function getPendingApprovalCount() {
        return await http.get<{ count: number }>("/application/pending-approval-count");
    }

    export async function submitApplication(data: ApplicationCreateData) {
        return await http.post<ApplicationCreateResult>("/application/submit", { data });
    }

    export async function getMyApplications() {
        return await http.get<GetApplicationsResult>("/application/my-applications");
    }

    export async function cancelApplication(appId: number) {
        return await http.put(`/application/${appId}/cancel`);
    }

    export async function getPendingApprovalList(query: PendingApprovalListQuery) {
        return await http.get<PendingApprovalListResult>("/application/pending-list", { params: query });
    }

    export async function approveApplication(appId: number, data: { approved: boolean; reason?: string }) {
        return await http.put(`/application/${appId}/approve`, { data });
    }

}

// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace accountApi {
    export async function getAccountList(query: AccountListQuery) {
        return await http.get<AccountListResult>("/account/list", { params: query });
    }

    export async function createEmployee(data: AccountCreateData): Promise<AccountInfo> {
        return await http.post<AccountInfo>("/admin/employees", { data });
    }

    export async function updateEmployee(
        employeeId: number,
        data: AccountUpdateData
    ): Promise<void> {
        return await http.put(`/admin/employees/${employeeId}`, { data });
    }

    export async function resetPassword(employeeId: number): Promise<void> {
        return await http.put(`/admin/employees/${employeeId}/reset-password`);
    }

    export async function toggleStatus(employeeId: number, status: StatusType): Promise<void> {
        return await http.put(`/admin/employees/${employeeId}/status`, { data: { status } });
    }
}

// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace departmentApi {
    export async function getDepartmentList(): Promise<{ deptId: number; deptName: string }[]> {
        return await http.get<{ deptId: number; deptName: string }[]>("/admin/departments");
    }

    export async function getTree() {
        return await http.get<any[]>("/admin/departments/tree");
    }
    export async function create(data: { name: string; parentId?: number; leaderId?: number; status?: number }) {
        return await http.post("/admin/departments", { data });
    }
    export async function update(deptId: number, data: { name?: string; leaderId?: number; status?: number }) {
        return await http.put(`/admin/departments/${deptId}`, { data });
    }
    export async function delete_(deptId: number) {
        return await http.del(`/admin/departments/${deptId}`);
    }
}


// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace otherApi {

    export async function upload(data: { data: FormData; onUploadProgress?: (progressEvent: AxiosProgressEvent) => void }) {
        return await http.post<UploadResult>("/upload", { data: data.data, headers: { "Content-Type": "multipart/form-data" } });
    }

    export async function getLocation(query: LocationInfoQuery): Promise<LocationInfoResult> {
        return await http.get<LocationInfoResult>("/location", { params: query });
    }

    export async function getNotices(query: NoticesQuery) {
        return await http.get<NoticesResult>("/notices", { params: query });
    }

}

export namespace locationApi {
    export async function getList(params: { page: number; size: number }) {
        return await http.get<PaginatedResult<any>>("/admin/locations", { params });
    }
    export async function create(data: any) { return await http.post("/admin/locations", { data }); }
    export async function update(id: number, data: any) { return await http.put(`/admin/locations/${id}`, { data }); }
    export async function delete_(id: number) { return await http.del(`/admin/locations/${id}`); }
}

export namespace groupApi {
    export async function getList(params: { page: number; size: number }) {
        return await http.get<PaginatedResult<any>>("/admin/groups", { params });
    }
    export async function create(data: any) { return await http.post("/admin/groups", { data }); }
    export async function update(id: number, data: any) { return await http.put(`/admin/groups/${id}`, { data }); }
    export async function delete_(id: number) { return await http.del(`/admin/groups/${id}`); }
}

export namespace ruleApi {
    export async function getList(params: { page: number; size: number }) {
        return await http.get<PaginatedResult<any>>("/admin/rules", { params });
    }
    export async function getDetail(id: number) { return await http.get(`/admin/rules/${id}`); }
    export async function create(data: any) { return await http.post("/admin/rules", { data }); }
    export async function update(id: number, data: any) { return await http.put(`/admin/rules/${id}`, { data }); }
    export async function delete_(id: number) { return await http.del(`/admin/rules/${id}`); }
}

export namespace positionApi {
    export async function getList(deptId?: number) {
        const params = deptId ? { deptId } : {};
        return await http.get<any[]>("/admin/positions", { params });
    }
    export async function create(data: { name: string; deptId: number; status?: number }) {
        return await http.post("/admin/positions", { data });
    }
    export async function update(positionId: number, data: { name?: string; deptId?: number; status?: number }) {
        return await http.put(`/admin/positions/${positionId}`, { data });
    }
    export async function delete_(positionId: number) {
        return await http.del(`/admin/positions/${positionId}`);
    }
}

export namespace employeeApi {
    export async function getSimpleList() {
        return await http.get<{ id: number; name: string; deptId: number }[]>("/admin/employees/simple");
    }
}
