/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file api.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/04/03 13:25
 * @desc Mock接口模拟文件
 * @copyrigh-t CC BY-NC-SA 2026. All rights reserved.
 * */

import { type Nullable, RoleType, StatusType } from "@/types/common";
import ApplicationService from "@/mock/services/application.service";
import { extractUserFromRequest, generateToken } from "@/utils/jwt";
import { MockServerBase, route as mockRoute } from "@/mock/common";
import AttendanceService from "@/mock/services/attendance.service";
import { hashPassword, verifyPassword } from "@/utils/password";
import EmployeeService from "@/mock/services/employee.service";
import { ApplicationStatus } from "@/types/common";
import { Between } from "typeorm";
import type {
    MonthlyAttendanceDetailResponse,
    UsernameOrPasswordErrorResponse,
    MonthlyAttendanceDetailRequest,
    TodayAttendanceStatusResponse,
    PendingApprovalListResponse,
    ApplicationCreateResponse,
    LocationNotExistsResponse,
    ApplicationCreateRequest,
    GetApplicationsResponse,
    GetMonthlyTrendResponse,
    AttendanceRateResponse,
    FetchUserInfoResponse,
    UserNotExistsResponse,
    LocationInfoResponse,
    UnauthorizedResponse,
    AccountCreateRequest,
    AccountUpdateRequest,
    ResetPasswordRequest,
    ToggleStatusRequest,
    LocationInfoRequest,
    AccountListResponse,
    ParamsErrorResponse,
    AccountBanResponse,
    AccountListRequest,
    NoticesResponse,
    NoticesReqeust,
    UploadResponse,
    LoginResponse,
    UploadRequest,
    ClockRequest,
    EmptyRequest,
    HttpResponse,
    LoginRequest,
    AccountInfo
} from "@/types/api";
import {
    applicationRepo,
    clockRecordRepo,
    departmentRepo,
    employeeRepo,
    locationRepo,
    noticeRepo
} from "@/mock/dataSource";

type RouteReturn<T, Es extends HttpResponse<null>[] = never> =
    | (T extends HttpResponse<infer R> ? R : T)
    | (Es extends [never] ? HttpResponse<null> : Es[number]);

/**
 * @summary api接口前缀
 * @desc 接口前缀，所有接口都以此为前缀。
 *
 * @constant {string} PREFIX
 *
 * @version 1.0.0
 *
 * @see route
 * */
const PREFIX = "/api/v1";

/**
 * @summary 对原路由前缀免写封装
 * @desc 封装了对原路由前缀的免写，使得调用mockRoute时可以省略前缀。
 *
 * @param {...Parameters<typeof mockRoute>} args 原路由参数
 *
 * @returns {ReturnType<typeof mockRoute>} 原路由返回值
 *
 * @see mockRoute
 * @see PREFIX
 * */
function route(...args: Parameters<typeof mockRoute>): ReturnType<typeof mockRoute> {
    if (args.length && !args[0].startsWith(PREFIX)) args[0] = PREFIX + args[0];

    return mockRoute(...args);
}

/**
 * @class MockServer
 *
 * @summary 接口模拟类
 * @classDesc 通过继承 MockServerBase 类，一键生成和导出符合mock接口的模拟数据。
 * */
class MockServer extends MockServerBase {
    private employeeService = new EmployeeService();
    private applicationService = new ApplicationService();
    private attendanceService = new AttendanceService();

    constructor() {
        super();
    }

    /* ==================== 认证相关 ==================== */

    // @ts-ignore
    @route("/auth/login", "POST")
    async login(
        request: LoginRequest
    ): Promise<RouteReturn<LoginResponse, [UsernameOrPasswordErrorResponse, AccountBanResponse]>> {
        const { empNo, password } = request.body.data;

        const employee = await employeeRepo.findOne({ where: { empNo } });

        if (!employee || !(await verifyPassword(password, employee.passwordHash)))
            return { code: 401, msg: "用户名或密码错误", data: null };

        if (employee.status === StatusType.DISABLED) return { code: 403, msg: "账号已被禁用", data: null };

        const token = generateToken(employee.employeeId, employee.empNo);

        const { passwordHash, ...info } = employee;

        if (employee.deptId)
            info.deptName = (await departmentRepo.findOne({ where: { deptId: employee.deptId } }))?.deptName || "";

        return { token, userInfo: info };
    }

    /* ==================== 用户相关 ==================== */

    // @ts-ignore
    @route("/user/info", "GET")
    async fetchUserInfo(
        request: EmptyRequest
    ): Promise<RouteReturn<FetchUserInfoResponse, [UnauthorizedResponse, UserNotExistsResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录", data: null };

        const employee = await this.employeeService.getEmployeeInfo(employeeId);

        if (!employee) return { code: 404, msg: "用户不存在", data: null };

        return employee;
    }

    /* ==================== 报表相关 ==================== */

    // @ts-ignore
    @route("/report/user/today-attendance-status", "GET")
    async getTodayAttendanceStatus(
        request: EmptyRequest
    ): Promise<RouteReturn<TodayAttendanceStatusResponse, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const result = await this.attendanceService.getDailyAttendanceStatus(employeeId, new Date());

        return { status: result || [] };
    }

    // @ts-ignore
    @route("/report/user/monthly-attendance-detail", "GET")
    async getMonthlyAttendanceDetail(
        request: MonthlyAttendanceDetailRequest
    ): Promise<RouteReturn<MonthlyAttendanceDetailResponse, [ParamsErrorResponse, UnauthorizedResponse]>> {
        if (!request.query) return { code: 400, msg: "参数错误" };

        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const { startTime, endTime } = request.query;

        const result = await this.attendanceService.getDurationAttendanceDetail(
            employeeId,
            new Date(startTime),
            new Date(endTime)
        );

        return { datas: result };
    }

    /* ==================== 统计相关 ==================== */

    // @ts-ignore
    @route("/statistic/user/attendance-rate", "GET")
    async getAttendanceRate(
        request: EmptyRequest
    ): Promise<RouteReturn<AttendanceRateResponse, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const employee = await employeeRepo.findOne({ where: { employeeId } });

        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth() + 1;
        const firstDay = new Date(year, month - 1, 1);
        const lastDay = new Date(year, month, 0);

        // 应出勤天数：周一到周五，排除周末
        let expectedDays = 0;
        let current = new Date(firstDay);
        while (current <= lastDay) {
            const dayOfWeek = current.getDay();
            if (dayOfWeek !== 0 && dayOfWeek !== 6) expectedDays++;
            current.setDate(current.getDate() + 1);
        }
        if (expectedDays === 0) return { personalRate: 100, deptAvgRate: 75 };

        // 实际出勤天数：有打卡记录且状态不是缺卡/请假的天数
        const records = await clockRecordRepo.find({
            where: {
                employeeId,
                clockDate: Between(firstDay.toISOString().slice(0, 10), lastDay.toISOString().slice(0, 10))
            }
        });
        const uniqueDays = new Set(records.map(r => r.clockDate));
        const actualDays = uniqueDays.size;
        const personalRate = Math.round((actualDays / expectedDays) * 100);

        // 部门平均考勤率：同级部门所有员工平均值（简化：全局平均）
        const allEmployees = await employeeRepo.find({ where: { deptId: employee?.deptId } });
        let totalRate = 0;
        for (const emp of allEmployees) {
            const empRecords = await clockRecordRepo.find({
                where: {
                    employeeId: emp.employeeId,
                    clockDate: Between(firstDay.toISOString().slice(0, 10), lastDay.toISOString().slice(0, 10))
                }
            });
            const empUniqueDays = new Set(empRecords.map(r => r.clockDate));
            totalRate += (empUniqueDays.size / expectedDays) * 100;
        }
        const deptAvgRate = allEmployees.length ? Math.round(totalRate / allEmployees.length) : 75;
        return { personalRate, deptAvgRate };
    }

    // @ts-ignore
    @route("/statistic/company/monthly-trend", "GET")
    async getMonthlyTrend(
        request: EmptyRequest
    ): Promise<RouteReturn<GetMonthlyTrendResponse, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);
        if (!employeeId) return { code: 401, msg: "请先登录" };
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth() + 1;
        const daysInMonth = new Date(year, month, 0).getDate();
        const dates: string[] = [];
        const rates: number[] = [];

        const allEmployees = await employeeRepo.find();
        const totalEmployees = allEmployees.length;
        if (totalEmployees === 0) return { dates: [], rates: [] };

        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            dates.push(`${month}/${day}`);
            // 统计当天有打卡记录的不同员工数
            const clockedCount = await clockRecordRepo
                .createQueryBuilder("c")
                .where("c.clockDate = :date", { date: dateStr })
                .select("COUNT(DISTINCT c.employeeId)", "cnt")
                .getRawOne();
            const rate = Math.round(((clockedCount?.cnt || 0) / totalEmployees) * 100);
            rates.push(rate);
        }
        return { dates, rates };
    }

    /* ==================== 申请相关 ==================== */

    // @ts-ignore
    @route("/application/pending-approval-count", "GET")
    async getPendingApprovalCount(
        request: EmptyRequest
    ): Promise<RouteReturn<{ count: number }, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const currentUser = await employeeRepo.findOne({ where: { employeeId } });

        if (!currentUser) return { count: 0 };

        let whereCondition = {};

        if (currentUser.role === RoleType.ADMIN)
            // 管理员可查看所有待审批
            whereCondition = { status: ApplicationStatus.PENDING };
        else if (currentUser.role === RoleType.LEADER)
            // 部门主管查看本部门员工申请
            whereCondition = { status: ApplicationStatus.PENDING, department: { deptId: currentUser.deptId } };
        else return { count: 0 };

        const count = await applicationRepo.count({ where: whereCondition, relations: ["employee"] });

        return { count };
    }

    // @ts-ignore
    @route("/application/submit", "POST")
    async applicationCreate(
        request: ApplicationCreateRequest
    ): Promise<RouteReturn<ApplicationCreateResponse, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const { data } = request.body;

        const newApp = applicationRepo.create({
            employeeId,
            ...data,
            status: ApplicationStatus.PENDING,
            createTime: new Date()
        });

        await applicationRepo.save(newApp);

        return {
            ...newApp,
            startTime: newApp.startTime,
            endTime: newApp.endTime,
            createTime: newApp.createTime.toISOString()
        };
    }

    // @ts-ignore
    @route("/application/my-applications", "GET")
    async getMyApplications(
        request: EmptyRequest
    ): Promise<RouteReturn<GetApplicationsResponse, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const page = Number(request.query.page) || 1;
        const size = Number(request.query.size) || 10;

        const [list, total] = await applicationRepo.findAndCount({
            where: { employeeId },
            order: { createTime: "DESC" },
            skip: (page - 1) * size,
            take: size
        });

        const formattedList = list.map(app => ({
            ...app,
            startTime: app.startTime.toISOString(),
            endTime: app.endTime.toISOString(),
            createTime: app.createTime.toISOString()
        }));

        return {
            list: formattedList,
            total,
            page,
            pageSize: size,
            totalPages: Math.ceil(total / size)
        };
    }

    // @ts-ignore
    @route("/application/:appId/cancel", "PUT")
    async cancelApplication(request: EmptyRequest): Promise<RouteReturn<any>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const appId = parseInt(request.params.appId);

        const app = await applicationRepo.findOne({ where: { appId, employeeId } });

        if (!app || app.status !== ApplicationStatus.PENDING) return { code: 400, msg: "无法撤销" };

        app.status = ApplicationStatus.CANCELLED;

        await applicationRepo.save(app);

        return null;
    }

    /**
     * @summary 审批申请（通过/驳回）
     * @desc 先检查token，然后修改申请状态。
     */
    // @ts-ignore
// ==================== 申请相关 ====================

    @route("/application/:appId/approve", "PUT")
    async approveApplication(
        request: any // 实际类型可定义为 ApproveApplicationRequest
    ): Promise<RouteReturn<boolean, [UnauthorizedResponse, ParamsErrorResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);
        if (!employeeId) return { code: 401, msg: "请先登录" };

        const appId = parseInt(request.params.appId);
        if (isNaN(appId)) return { code: 400, msg: "参数错误" };

        // 获取审批人信息（角色、部门）
        const approver = await employeeRepo.findOne({
            where: { employeeId },
            relations: ["department"]
        });
        if (!approver) return { code: 401, msg: "用户不存在" };

        // 查询申请，连带员工信息（用于权限判断）
        const application = await applicationRepo.findOne({
            where: { appId },
            relations: ["employee", "employee.department"]
        });
        if (!application) return { code: 404, msg: "申请不存在" };

        // 只能审批待审批（PENDING = 0）的申请
        if (application.status !== ApplicationStatus.PENDING) {
            return { code: 400, msg: "该申请已处理", data: null };
        }

        // ========== 权限校验 ==========
        const isAdmin = approver.role === RoleType.ADMIN;
        const isHR = approver.role === RoleType.HR;
        const isLeader = approver.role === RoleType.LEADER;

        let hasPermission = false;
        if (isAdmin) {
            hasPermission = true;
        } else if (isHR || isLeader) {
            // HR 或部门负责人只能审批本部门员工的申请
            const applicantDeptId = application.employee?.deptId;
            const approverDeptId = approver.deptId;
            hasPermission = applicantDeptId === approverDeptId;
        }

        if (!hasPermission) {
            return { code: 403, msg: "无权限审批此申请", data: null };
        }

        // ========== 执行审批 ==========
        const { approved, reason } = request.body.data || {};
        if (typeof approved !== 'boolean') {
            return { code: 400, msg: "缺少审批结果", data: null };
        }

        application.status = approved ? ApplicationStatus.APPROVED : ApplicationStatus.REJECTED;
        if (!approved && reason) {
            application.rejectReason = reason;
        }
        await applicationRepo.save(application);

        return true;
    }

    /**
     * @summary 获取待审批申请列表
     * @desc 先检查token，然后随机生成待审批申请列表。
     *
     * @param {AxiosRequest<null>} request 请求参数（实际无需参数）
     *
     * @returns {HttpResponse<null> | Array<{ appId: number; applicantName: string; appType: number; createTime: string }>} 待审批申请列表结果或错误信息
     * */
    // @ts-ignore
    @route("/application/pending-list", "GET")
    async getPendingApprovalList(
        request: EmptyRequest
    ): Promise<RouteReturn<PendingApprovalListResponse, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const page = Number(request.query.page) || 1;
        const size = Number(request.query.size) || 10;

        return await this.applicationService.getPendingApprovalList(employeeId, page, size);
    }

    /* ==================== 账号相关 ==================== */

    // @ts-ignore
    @route("/account/list", "GET")
    async getAccountList(
        request: AccountListRequest
    ): Promise<RouteReturn<AccountListResponse, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);
        if (!employeeId) return { code: 401, msg: "请先登录" };

        const page = Number(request.query.page) || 1;
        const size = Number(request.query.size) || 10;
        const keyword = request.query.keyword;

        let queryBuilder = employeeRepo.createQueryBuilder("emp").leftJoinAndSelect("emp.department", "dept");

        if (keyword) {
            queryBuilder = queryBuilder.where("emp.empNo LIKE :keyword OR emp.name LIKE :keyword", {
                keyword: `%${keyword}%`
            });
        }

        const [list, total] = await queryBuilder
            .skip((page - 1) * size)
            .take(size)
            .getManyAndCount();

        const safeList = list.map(({ passwordHash, ...rest }) => ({
            ...rest,
            deptName: rest.department?.deptName || ""
        }));

        return {
            list: safeList,
            total,
            page,
            pageSize: size,
            totalPages: Math.ceil(total / size)
        };
    }

    @route("/admin/employees", "POST")
    async createEmployee(request: AccountCreateRequest): Promise<RouteReturn<AccountInfo, [UnauthorizedResponse]>> {
        const currentId = this.getCurrentEmployeeId(request);
        if (!currentId) return { code: 401, msg: "请先登录" };

        const { data } = request.body;
        const { empNo, name, role, deptId, password = "123456" } = data;

        // 检查工号是否已存在
        const exist = await employeeRepo.findOne({ where: { empNo } });
        if (exist) return { code: 400, msg: "工号已存在", data: null };

        const passwordHash = await hashPassword(password);

        const newEmployee = employeeRepo.create({
            empNo,
            name,
            role,
            deptId,
            passwordHash,
            status: StatusType.ENABLED
        });
        await employeeRepo.save(newEmployee);

        // 返回创建后的信息（不含密码）
        const { passwordHash: _, ...info } = newEmployee;
        const dept = await departmentRepo.findOne({ where: { deptId } });
        (info as any).deptName = dept?.deptName || "";

        return info as AccountInfo;
    }

    // @ts-ignore
    @route("/admin/employees/:employeeId", "PUT")
    async updateEmployee(request: AccountUpdateRequest): Promise<RouteReturn<void, [UnauthorizedResponse]>> {
        const currentId = this.getCurrentEmployeeId(request);
        if (!currentId) return { code: 401, msg: "请先登录" };

        const employeeId = parseInt(request.params.employeeId);
        const { data } = request.body;
        const { name, role, deptId, status } = data;

        const employee = await employeeRepo.findOne({ where: { employeeId } });
        if (!employee) return { code: 404, msg: "员工不存在", data: null };

        if (name !== undefined) employee.name = name;
        if (role !== undefined) employee.role = role;
        if (deptId !== undefined) employee.deptId = deptId;
        if (status !== undefined) employee.status = status;

        await employeeRepo.save(employee);

        return null;
    }

    // @ts-ignore
    @route("/admin/employees/:employeeId/reset-password", "PUT")
    async resetPassword(request: ResetPasswordRequest): Promise<RouteReturn<void, [UnauthorizedResponse]>> {
        const currentId = this.getCurrentEmployeeId(request);
        if (!currentId) return { code: 401, msg: "请先登录" };

        const employeeId = parseInt(request.params.employeeId);
        const employee = await employeeRepo.findOne({ where: { employeeId } });
        if (!employee) return { code: 404, msg: "员工不存在", data: null };

        const defaultPassword = "123456";
        employee.passwordHash = await hashPassword(defaultPassword);
        await employeeRepo.save(employee);
        return null;
    }

    // @ts-ignore
    @route("/admin/employees/:employeeId/status", "PUT")
    async toggleEmployeeStatus(request: ToggleStatusRequest): Promise<RouteReturn<void, [UnauthorizedResponse]>> {
        const currentId = this.getCurrentEmployeeId(request);
        if (!currentId) return { code: 401, msg: "请先登录" };

        const employeeId = parseInt(request.params.employeeId);
        const { data } = request.body;
        const { status } = data; // status 为 StatusType

        const employee = await employeeRepo.findOne({ where: { employeeId } });
        if (!employee) return { code: 404, msg: "员工不存在", data: null };

        employee.status = status;
        await employeeRepo.save(employee);
        return null;
    }

    /* ==================== 部门相关 ==================== */

    // @ts-ignore
    @route("/admin/departments", "GET")
    async getDepartments(
        request: EmptyRequest
    ): Promise<RouteReturn<{ deptId: number; deptName: string }[], [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);
        if (!employeeId) return { code: 401, msg: "请先登录" };

        const depts = await departmentRepo.find({
            select: ["deptId", "deptName"],
            where: { status: 1 }
        });
        return depts;
    }

    /* ==================== 打卡相关 ==================== */

    // @ts-ignore
    @route("/clock/record", "POST")
    async checkIn(request: ClockRequest): Promise<RouteReturn<boolean, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const { longitude, latitude, locationId, time } = request.body.data;

        const clockRecord = clockRecordRepo.create({
            employeeId,
            clockDate: new Date(time).toISOString().slice(0, 10),
            clockTime: new Date(time),
            clockType: 0, // 0上班 1下班，具体规则可扩展
            longitude,
            latitude,
            location: locationId.toString(),
            isValid: 1,
            status: 0
        });

        await clockRecordRepo.save(clockRecord);

        return true;
    }

    /* ==================== 其它 ==================== */

    // @ts-ignore
    @route("/location", "GET")
    async getLocation(
        request: LocationInfoRequest
    ): Promise<RouteReturn<LocationInfoResponse, [UnauthorizedResponse, LocationNotExistsResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const locationId = request.query.locationId;

        const location = await locationRepo.findOne({ where: { locId: locationId } });

        return location || { code: 404, msg: "位置信息不存在", data: null };
    }

    /**
     * @summary 上传文件
     * @desc 先检查token，然后随机返回上传结果。
     *
     * @param {AxiosRequest<FormData>} request 请求参数（实际为文件）
     *
     * @returns {HttpResponse<null> | string} 上传结果或错误信息
     * */
    // @ts-ignore
    @route("/upload", "POST")
    async upload(request: UploadRequest): Promise<RouteReturn<UploadResponse, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        return "/file-url";
    }

    // @ts-ignore
    @route("/notices", "GET")
    async getNotices(request: NoticesReqeust): Promise<RouteReturn<NoticesResponse, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);
        if (!employeeId) return { code: 401, msg: "请先登录" };
        const page = Number(request.query.page) || 1;
        const size = Number(request.query.size) || 10;
        const [list, total] = await noticeRepo.findAndCount({
            where: { status: 1 },
            order: { publishTime: "DESC" },
            skip: (page - 1) * size,
            take: size
        });
        return {
            list: list.map(n => ({ id: n.id, title: n.title, publishTime: n.publishTime })),
            total,
            page,
            pageSize: size,
            totalPages: Math.ceil(total / size)
        };
    }

    /* ==================== 辅助方法 ==================== */
    protected getCurrentEmployeeId(request: any): Nullable<number> {
        const employee = extractUserFromRequest(request);

        return employee?.employeeId ?? null;
    }
}

export default MockServer.export();
