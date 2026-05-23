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

import { ApplicationStatus, type Nullable, RoleType, RuleType, StatusType } from "@/types/common";
import ApplicationService from "@/mock/services/application.service";
import { extractUserFromRequest, generateToken } from "@/utils/jwt";
import { MockServerBase, route as mockRoute } from "@/mock/common";
import AttendanceService from "@/mock/services/attendance.service";
import { hashPassword, verifyPassword } from "@/utils/password";
import EmployeeService from "@/mock/services/employee.service";
import { Between } from "typeorm";
import type {
    UsernameOrPasswordErrorResponse,
    MonthlyAttendanceDetailResponse,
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
    AccountUpdateRequest,
    AccountCreateRequest,
    LocationInfoResponse,
    ResetPasswordRequest,
    UnauthorizedResponse,
    AccountListResponse,
    LocationInfoRequest,
    ParamsErrorResponse,
    ToggleStatusRequest,
    AccountListRequest,
    AccountBanResponse,
    NoticesResponse,
    UploadResponse,
    NoticesReqeust,
    LoginResponse,
    UploadRequest,
    ClockRequest,
    EmptyRequest,
    HttpResponse,
    LoginRequest,
    AccountInfo
} from "@/types/api";
import {
    attendanceGroupRepo,
    attendanceRuleRepo,
    clockRecordRepo,
    applicationRepo,
    departmentRepo,
    AppDataSource,
    employeeRepo,
    ruleSlotsRepo,
    ruleTotalRepo,
    locationRepo,
    positionRepo,
    noticeRepo,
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

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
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

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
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

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/report/user/today-attendance-status", "GET")
    async getTodayAttendanceStatus(
        request: EmptyRequest
    ): Promise<RouteReturn<TodayAttendanceStatusResponse, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const result = await this.attendanceService.getDailyAttendanceStatus(employeeId, new Date());

        return { status: result || [] };
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/report/user/monthly-attendance-detail", "GET")
    async getMonthlyAttendanceDetail(
        request: MonthlyAttendanceDetailRequest
    ): Promise<RouteReturn<MonthlyAttendanceDetailResponse, [ParamsErrorResponse, UnauthorizedResponse, UserNotExistsResponse]>> {
        console.log(request.query);
        if (!request.query) return { code: 400, msg: "参数错误" };

        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const { empNo: otherEmpNo, startTime, endTime } = request.query;

        const id =
            otherEmpNo !== undefined
                ? (await employeeRepo.findOne({ where: { empNo: otherEmpNo } }))?.employeeId
                : employeeId;

        if (!id) return { code: 404, msg: "用户不存在" };

        const result = await this.attendanceService.getDurationAttendanceDetail(
            id,
            new Date(startTime),
            new Date(endTime)
        );

        return { datas: result };
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/report/department", "GET")
    async getDepartmentReport(request: any): Promise<RouteReturn<any>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const { deptId, startDate, endDate } = request.query;
        // 获取当前用户权限（管理员/部门负责人）
        const currentUser = await employeeRepo.findOne({ where: { employeeId } });

        if (!currentUser) return { code: 403, msg: "无权限" };

        // 构建部门查询条件
        let targetDeptId: number | null = null;

        if (deptId && deptId !== "all") targetDeptId = Number(deptId);
        else if (currentUser.role !== RoleType.ADMIN)
            // 非管理员只能看自己部门
            targetDeptId = currentUser.deptId;

        // 获取员工列表
        const employees = await employeeRepo.find({
            where: targetDeptId ? { deptId: targetDeptId } : {},
            relations: ["department"]
        });

        // 计算工作日天数
        const workDays = this.getWorkDaysCount(new Date(startDate), new Date(endDate));

        const list = [];
        let totalLate = 0,
            totalAbsent = 0,
            totalActual = 0,
            totalShould = 0;

        for (const emp of employees) {
            // 调用 attendanceService 获取员工在日期范围内的考勤统计
            const stats = await this.attendanceService.getDurationStatistics(
                emp.employeeId,
                new Date(startDate),
                new Date(endDate)
            );
            list.push({
                name: emp.name,
                empNo: emp.empNo,
                deptName: emp.department?.deptName || "",
                shouldDays: workDays,
                actualDays: stats.actualDays,
                normalDays: stats.normalDays,
                lateDays: stats.lateDays,
                earlyDays: stats.earlyDays,
                absentDays: stats.absentDays,
                attendanceRate: workDays > 0 ? Number(((stats.actualDays / workDays) * 100).toFixed(1)) : 0
            });
            totalLate += stats.lateDays;
            totalAbsent += stats.absentDays;
            totalActual += stats.actualDays;
            totalShould += workDays;
        }

        const avgRate = totalShould > 0 ? Number(((totalActual / totalShould) * 100).toFixed(1)) : 0;

        return {
            list,
            totalEmployees: employees.length,
            avgRate,
            totalLate,
            totalAbsent
        };
    }

    /* ==================== 统计相关 ==================== */

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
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

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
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

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/application/pending-approval-count", "GET")
    async getPendingApprovalCount(
        request: EmptyRequest
    ): Promise<RouteReturn<{ count: number }, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const currentUser = await employeeRepo.findOne({ where: { employeeId } });

        if (!currentUser) return { count: 0 };

        let whereCondition: any = { status: ApplicationStatus.PENDING };

        if (currentUser.role === RoleType.ADMIN) {
            // 管理员查看所有
        } else if (currentUser.role === RoleType.LEADER || currentUser.role === RoleType.HR) {
            // 部门负责人/HR 只能查看本部门员工的申请
            whereCondition = {
                status: ApplicationStatus.PENDING,
                employee: {
                    department: { deptId: currentUser.deptId }
                }
            };
        } else {
            return { count: 0 };
        }

        const count = await applicationRepo.count({
            where: whereCondition,
            relations: ["employee", "employee.department"]
        });

        return { count };
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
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

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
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

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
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
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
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

        if (!hasPermission) return { code: 403, msg: "无权限审批此申请", data: null };

        // ========== 执行审批 ==========
        const { approved, reason } = request.body.data || {};

        if (typeof approved !== "boolean") return { code: 400, msg: "缺少审批结果", data: null };

        application.status = approved ? ApplicationStatus.APPROVED : ApplicationStatus.REJECTED;
        if (!approved && reason) application.rejectReason = reason;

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
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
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

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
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

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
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

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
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

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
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

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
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

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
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

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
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

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/locations", "GET")
    async getLocations(request: any): Promise<RouteReturn<PaginatedResult<any>, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const page = Number(request.query.page) || 1;
        const size = Number(request.query.size) || 10;
        const [list, total] = await locationRepo.findAndCount({
            skip: (page - 1) * size,
            take: size,
            order: { locId: "ASC" }
        });

        return { list, total, page, pageSize: size, totalPages: Math.ceil(total / size) };
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/locations", "POST")
    async createLocation(request: any): Promise<RouteReturn<any, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const data = request.body.data;
        const newLoc = locationRepo.create(data);

        await locationRepo.save(newLoc);

        return newLoc;
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/locations/:locId", "PUT")
    async updateLocation(request: any): Promise<RouteReturn<void, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const locId = parseInt(request.params.locId);
        const data = request.body.data;

        await locationRepo.update(locId, data);

        return null;
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/locations/:locId", "DELETE")
    async deleteLocation(request: any): Promise<RouteReturn<void, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const locId = parseInt(request.params.locId);

        await locationRepo.delete(locId);

        return null;
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/groups", "GET")
    async getGroups(request: any): Promise<RouteReturn<PaginatedResult<any>, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const page = Number(request.query.page) || 1;
        const size = Number(request.query.size) || 10;
        const [list, total] = await attendanceGroupRepo.findAndCount({
            relations: ["rule", "department", "locations"],
            skip: (page - 1) * size,
            take: size
        });

        return { list, total, page, pageSize: size, totalPages: Math.ceil(total / size) };
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/groups", "POST")
    async createGroup(request: any): Promise<RouteReturn<any, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const { groupName, ruleId, deptId, locationIds } = request.body.data;
        const group = attendanceGroupRepo.create({
            groupName,
            rule: { ruleId },
            department: { deptId },
            locations: locationIds.map((id: number) => ({ locId: id }))
        });

        await attendanceGroupRepo.save(group);

        return group;
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/groups/:groupId", "PUT")
    async updateGroup(request: any): Promise<RouteReturn<void, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const groupId = parseInt(request.params.groupId);
        const { groupName, ruleId, deptId, locationIds, status } = request.body.data;
        const group = await attendanceGroupRepo.findOne({ where: { groupId }, relations: ["locations"] });

        if (!group) return { code: 404, msg: "考勤组不存在" };

        group.groupName = groupName ?? group.groupName;
        if (ruleId) group.rule = { ruleId } as any;
        if (deptId) group.department = { deptId } as any;
        if (status !== undefined) group.status = status;
        if (locationIds) group.locations = locationIds.map((id: number) => ({ locId: id }));

        await attendanceGroupRepo.save(group);

        return null;
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/groups/:groupId", "DELETE")
    async deleteGroup(request: any): Promise<RouteReturn<void, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const groupId = parseInt(request.params.groupId);

        // 1. 检查是否有员工关联此考勤组
        const employees = await employeeRepo.find({
            where: { attendanceGroup: { groupId } }
        });

        if (employees.length > 0) {
            return {
                code: 400,
                msg: `该考勤组下还有 ${employees.length} 名员工，请先将员工移到其他考勤组`,
                data: null
            };
        }

        // 2. 删除中间表 group_loc 中的关联记录（多对多地点关系）
        await AppDataSource.createQueryBuilder()
            .delete()
            .from("group_loc")
            .where("group_id = :groupId", { groupId })
            .execute();

        // 3. 删除考勤组
        await attendanceGroupRepo.delete(groupId);

        return null;
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/rules", "GET")
    async getRules(request: any): Promise<RouteReturn<PaginatedResult<any>, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const page = Number(request.query.page) || 1;
        const size = Number(request.query.size) || 10;
        const [list, total] = await attendanceRuleRepo.findAndCount({
            skip: (page - 1) * size,
            take: size
        });

        // 每条规则需要额外加载其时段/总时长配置
        for (const rule of list) {
            if (rule.ruleType === RuleType.MULTI_SLOT) {
                (rule as any).slots = await ruleSlotsRepo.find({ where: { ruleId: rule.ruleId } });
            } else {
                (rule as any).totalRule = await ruleTotalRepo.findOne({ where: { ruleId: rule.ruleId } });
            }
        }

        return { list, total, page, pageSize: size, totalPages: Math.ceil(total / size) };
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/rules/:ruleId", "GET")
    async getRuleDetail(request: any): Promise<RouteReturn<any, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const ruleId = parseInt(request.params.ruleId);
        const rule = await attendanceRuleRepo.findOne({ where: { ruleId } });

        if (!rule) return { code: 404, msg: "规则不存在" };

        if (rule.ruleType === RuleType.MULTI_SLOT)
            (rule as any).slots = await ruleSlotsRepo.find({ where: { ruleId } });
        else (rule as any).totalRule = await ruleTotalRepo.findOne({ where: { ruleId } });

        return rule;
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/rules", "POST")
    async createRule(request: any): Promise<RouteReturn<any, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const data = request.body.data;
        const { ruleName, ruleType, lateMinutes, earlyMinutes, slots, totalMinutes, coreHours } = data;
        const rule = attendanceRuleRepo.create({
            ruleName,
            ruleType,
            lateMinutes,
            earlyMinutes
        });

        await attendanceRuleRepo.save(rule);

        if (ruleType === RuleType.MULTI_SLOT && slots) {
            for (const slot of slots) {
                const slotEntity = ruleSlotsRepo.create({
                    ruleId: rule.ruleId,
                    locationId: slot.locationId,
                    slotName: slot.slotName,
                    startTime: slot.startTime,
                    endTime: slot.endTime,
                    state: StatusType.ENABLED
                });

                await ruleSlotsRepo.save(slotEntity);
            }
        } else if (ruleType === RuleType.TOTAL_HOURS) {
            const totalEntity = ruleTotalRepo.create({
                ruleId: rule.ruleId,
                times: totalMinutes,
                coreHours: coreHours,
                state: StatusType.ENABLED
            });

            await ruleTotalRepo.save(totalEntity);
        }

        return rule;
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/rules/:ruleId", "PUT")
    async updateRule(request: any): Promise<RouteReturn<void, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const ruleId = parseInt(request.params.ruleId);
        const data = request.body.data;
        const rule = await attendanceRuleRepo.findOne({ where: { ruleId } });

        if (!rule) return { code: 404, msg: "规则不存在" };

        rule.ruleName = data.ruleName ?? rule.ruleName;
        rule.lateMinutes = data.lateMinutes ?? rule.lateMinutes;
        rule.earlyMinutes = data.earlyMinutes ?? rule.earlyMinutes;
        await attendanceRuleRepo.save(rule);
        // 更新关联的时段或总时长（先删除后重建）
        if (rule.ruleType === RuleType.MULTI_SLOT && data.slots) {
            await ruleSlotsRepo.delete({ ruleId });
            for (const slot of data.slots) {
                const slotEntity = ruleSlotsRepo.create({
                    ruleId,
                    locationId: slot.locationId,
                    slotName: slot.slotName,
                    startTime: slot.startTime,
                    endTime: slot.endTime,
                    state: StatusType.ENABLED
                });

                await ruleSlotsRepo.save(slotEntity);
            }
        } else if (rule.ruleType === RuleType.TOTAL_HOURS) {
            await ruleTotalRepo.delete({ ruleId });
            const totalEntity = ruleTotalRepo.create({
                ruleId,
                times: data.totalMinutes,
                coreHours: data.coreHours,
                state: StatusType.ENABLED
            });

            await ruleTotalRepo.save(totalEntity);
        }

        return null;
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/rules/:ruleId", "DELETE")
    async deleteRule(request: any): Promise<RouteReturn<void, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const ruleId = parseInt(request.params.ruleId);

        // 先删除关联的时段/总时长
        await ruleSlotsRepo.delete({ ruleId });

        await ruleTotalRepo.delete({ ruleId });
        await attendanceRuleRepo.delete(ruleId);

        return null;
    }

    /**
     * @summary 上传文件
     * @desc 先检查token，然后随机返回上传结果。
     *
     * @param {AxiosRequest<FormData>} request 请求参数（实际为文件）
     *
     * @returns {HttpResponse<null> | string} 上传结果或错误信息
     * */
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/upload", "POST")
    async upload(request: UploadRequest): Promise<RouteReturn<UploadResponse, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        return "/file-url";
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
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

    // ==================== 组织架构 API ====================

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/departments/tree", "GET")
    async getDepartmentTree(request: EmptyRequest): Promise<RouteReturn<any[], [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const depts = await departmentRepo.find({
            select: ["deptId", "deptName", "deptLeaderId", "status", "parentId"]
        });

        if (!depts || depts.length === 0) return [];

        const map = new Map();
        const roots: any[] = [];

        // 构建节点对象，使用实际的列名（带 'dept_' 前缀）
        depts.forEach(dept => {
            const node = {
                deptId: dept.deptId,
                deptName: dept.deptName,
                deptLeaderId: dept.deptLeaderId,
                status: dept.status,
                parentId: dept.parentId,
                children: []
            };

            map.set(node.deptId, node);
        });

        // 构建树结构
        depts.forEach(dept => {
            const node = map.get(dept.deptId);
            const parentId = dept.parentId;

            if (parentId === null || parentId === undefined || parentId === 0) roots.push(node);
            else {
                const parent = map.get(parentId);

                if (parent) parent.children.push(node);
                else roots.push(node);
            }
        });

        return roots;
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/departments", "POST")
    async createDepartment(request: any): Promise<RouteReturn<any, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const { name, parentId, leaderId, status } = request.body.data;
        const parent = parentId ? await departmentRepo.findOne({ where: { deptId: parentId } }) : null;

        const newDept = departmentRepo.create({
            deptName: name,
            parent,
            parentId: parentId || null,
            deptLeaderId: leaderId || null,
            status: status ?? 1
        });

        await departmentRepo.save(newDept);

        return newDept;
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/departments/:deptId", "PUT")
    async updateDepartment(request: any): Promise<RouteReturn<void, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const deptId = parseInt(request.params.deptId);
        const { name, leaderId, status } = request.body.data;

        await departmentRepo.update(deptId, {
            deptName: name,
            deptLeaderId: leaderId,
            status
        });

        return null;
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/departments/:deptId", "DELETE")
    async deleteDepartment(request: any): Promise<RouteReturn<void, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const deptId = parseInt(request.params.deptId);
        // 检查是否有子部门
        const children = await departmentRepo.count({ where: { parent: { deptId } } });

        if (children > 0) return { code: 400, msg: "请先删除子部门", data: null };

        // 检查是否有员工
        const employees = await employeeRepo.count({ where: { deptId } });

        if (employees > 0) return { code: 400, msg: "请先转移或删除该部门下的员工", data: null };

        await departmentRepo.delete(deptId);

        return null;
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/positions", "GET")
    async getPositions(request: any): Promise<RouteReturn<any[], [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const deptId = request.query.deptId ? parseInt(request.query.deptId) : undefined;
        const query = positionRepo.createQueryBuilder("pos");

        if (deptId) query.where("pos.deptId = :deptId", { deptId });

        return await query.getMany();
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/positions", "POST")
    async createPosition(request: any): Promise<RouteReturn<any, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const { name, deptId, status } = request.body.data;
        const pos = positionRepo.create({ name, deptId, status: status ?? 1 });

        await positionRepo.save(pos);

        return pos;
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/positions/:positionId", "PUT")
    async updatePosition(request: any): Promise<RouteReturn<void, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const positionId = parseInt(request.params.positionId);
        const { name, deptId, status } = request.body.data;

        await positionRepo.update(positionId, { name, deptId, status });

        return null;
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/positions/:positionId", "DELETE")
    async deletePosition(request: any): Promise<RouteReturn<void, [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const positionId = parseInt(request.params.positionId);

        await positionRepo.delete(positionId);

        return null;
    }

    // 获取员工列表（用于选择部门负责人）
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    @route("/admin/employees/simple", "GET")
    async getSimpleEmployees(
        request: EmptyRequest
    ): Promise<RouteReturn<{ id: number; name: string; deptId: number }[], [UnauthorizedResponse]>> {
        const employeeId = this.getCurrentEmployeeId(request);

        if (!employeeId) return { code: 401, msg: "请先登录" };

        const employees = await employeeRepo.find({ select: ["employeeId", "name", "deptId"] });

        return employees.map(e => ({ id: e.employeeId, name: e.name, deptId: e.deptId }));
    }

    /* ==================== 辅助方法 ==================== */
    protected getCurrentEmployeeId(request: any): Nullable<number> {
        const employee = extractUserFromRequest(request);

        return employee?.employeeId ?? null;
    }

    protected getWorkDaysCount(startDate: Date, endDate: Date): number {
        let count = 0;
        const current = new Date(startDate);
        while (current <= endDate) {
            const dayOfWeek = current.getDay();
            if (dayOfWeek !== 0 && dayOfWeek !== 6) count++; // 0=周日,6=周六
            current.setDate(current.getDate() + 1);
        }
        return count;
    }
}

export default MockServer.export();
