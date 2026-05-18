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

import { genRandomDatePairs, randomChoice, randomEnumByWeightMap, randomTodayTime, timeOffset } from "@/utils";
import {
    StatusType,
    ApplicationType,
    CompensationType,
    LeaveType,
    MakeupPeriod,
    ApplicationStatus
} from "@/types/common";
import { MockServerBase, route as mockRoute } from "@/mock/common";
import type {
    LoginRequest,
    HttpResponse,
    LoginResponse,
    MonthlyAttendanceDetailInfo,
    LocationInfo,
    UserInfo,
    EmptyRequest,
    FetchUserInfoResponse,
    UsernameOrPasswordErrorResponse,
    UnauthorizedResponse,
    UserNotExistsResponse,
    ClockRequest,
    LocationInfoRequest,
    LocationInfoResponse,
    LocationNotExistsResponse,
    TodayAttendanceStatusResponse,
    MonthlyAttendanceDetailResponse,
    MonthlyAttendanceDetailRequest,
    ParamsErrorResponse,
    AttendanceRateResponse,
    AccountListResponse,
    TodayAttendanceStatusItem,
    AccountListQuery,
    AccountListRequest,
    ApplicationItem,
    ApplicationCreateRequest,
    ApplicationCreateResponse,
    GetApplicationsResponse,
    UploadRequest,
    UploadResponse,
    NoticesReqeust,
    NoticesResponse,
    HttpRequest,
    HttpRequestWithData,
    PendingApprovalListResponse,
    GetMonthlyTrendResponse, LocationListResult, LocationListResponse
} from "@/types/api";
import type { Nullable } from "@/types/common";
import { AppDataSource } from "@/mock/dataSource";

interface DbUserInfo extends UserInfo {
    passwordHash: string;
    salt: string;
}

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

const STATE_WEIGHT_MAP: Partial<Record<StatusType, number>> = {
    [StatusType.NORMAL]: 70,
    [StatusType.LATE]: 15,
    [StatusType.ABSENT]: 5,
    [StatusType.VACATION]: 10
};

/**
 * @class MockServer
 *
 * @summary 接口模拟类
 * @classDesc 通过继承 MockServerBase 类，一键生成和导出符合mock接口的模拟数据。
 * */
class MockServer extends MockServerBase {
    private userList: DbUserInfo[] = [
        {
            empNo: "EXP20260001",
            passwordHash: "c4318372f98f4c46ed3a32c16ee4d7a76c832886d887631c0294b3314f34edf1aslidf",
            salt: "aslidf",
            employeeId: 0,
            name: "edocsitahw",
            role: 0,
            deptId: 0,
            deptName: "t",
            enable: true
        },
        {
            empNo: "EXP20260002",
            passwordHash: "c4318372f98f4c46ed3a32c16ee4d7a76c832886d887631c0294b3314f34edf1aslidf",
            salt: "aslidf",
            employeeId: 1,
            name: "edocsitahw2",
            role: 1,
            deptId: 1,
            deptName: "t2",
            enable: false
        }
    ];

    private monthlyData: Map<string, MonthlyAttendanceDetailInfo> = new Map();
    private userApplications: Map<number, ApplicationItem[]> = new Map();
    private readonly locations: LocationInfo[] = [];

    private readonly now = new Date();

    constructor() {
        super();
        this.initMonthlyData(this.now.getFullYear(), this.now.getMonth() + 1);

        this.locations = Array.from({ length: 10 }).map((_, i) => ({
            id: i + 1,
            longitude: Math.random() * 180,
            latitude: Math.random() * 90,
            radius: Math.random() * 900 + 100,
            address: `地址${i + 1}`,
            name: `位置${i + 1}`
        }));

        for (const user of this.userList) {
            const userId = user.employeeId;
            const userApps: any[] = [];
            const recordCount = Math.floor(Math.random() * 8) + 3; // 3-10条
            for (let i = 0; i < recordCount; i++) {
                userApps.push(this.generateRandomApplication(userId, i));
            }
            // 按创建时间倒序排列
            userApps.sort((a, b) => new Date(b.createTime).getTime() - new Date(a.createTime).getTime());
            this.userApplications.set(userId, userApps);
        }
    }

    /* ==================== 认证相关 ==================== */

    /**
     * @summary 登录接口
     * @desc 登录接口，模拟登录成功返回token，失败返回错误信息。
     *
     * @param {AxiosRequest<LoginData>} request 请求参数
     *
     * @returns {HttpRequest<null> | LoginResult} 登录成功返回token，失败返回错误信息。
     * */
    // @ts-ignore
    @route("/auth/login", "POST")
    login(request: LoginRequest): RouteReturn<LoginResponse, [UsernameOrPasswordErrorResponse]> {
        const { empNo, passwordHash } = request.body.data;

        const uid = this.userList.findIndex(ui => ui.empNo === empNo);

        const userInfo = this.userList[uid];

        if (userInfo) {
            const realHash = passwordHash + userInfo.salt; // 在后端要加盐后在哈希

            if (realHash === userInfo.passwordHash) {
                const { passwordHash, salt, ...rest } = userInfo; // 剔除密码和盐

                const now = new Date();

                now.setHours(now.getHours() + 2);

                return { token: `${uid}-${empNo}-${now.getTime()}`, userInfo: rest };
            }
        }

        return { code: 401, msg: "用户名或密码错误", data: null };
    }

    /* ==================== 用户相关 ==================== */

    /**
     * @summary 获取用户信息
     * @desc 先检查token，然后返回用户信息。
     *
     * @param {AxiosRequest<null>} request 请求参数（实际无需参数）
     *
     * @returns {HttpResponse<null> | UserInfo} 用户信息或错误信息
     * */
    // @ts-ignore
    @route("/user/info", "GET")
    fetchUserInfo(
        request: EmptyRequest
    ): RouteReturn<FetchUserInfoResponse, [UnauthorizedResponse, UserNotExistsResponse]> {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        const { empNo } = info;

        const userInfo = this.userList.find(ui => ui.empNo === empNo);

        return userInfo || { code: 404, msg: "用户不存在", data: null };
    }

    /* ==================== 报表相关 ==================== */

    /**
     * @summary 获取用户今日打卡状态
     * @desc 先检查token，然后随机生成打卡状态。
     *
     * @param {AxiosRequest<null>} request 请求参数（实际无需参数）
     *
     * @returns {HttpResponse<null> | TodayAttendanceStatusResult} 打卡状态结果或错误信息
     * */
    // @ts-ignore
    @route("/report/user/today-attendance-status", "GET")
    getTodayAttendanceStatus(
        request: EmptyRequest
    ): RouteReturn<TodayAttendanceStatusResponse, [UnauthorizedResponse]> {
        const info = MockServer.parseToken(request);
        if (!info) return { code: 401, msg: "请先登录", data: null };

        const now = new Date();

        const year = now.getFullYear();
        const month = now.getUTCMonth() + 1;
        const day = now.getUTCDate();

        const todayKey = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        const todayData = this.monthlyData.get(todayKey);

        return { status: todayData?.status.map(item => this.computeTodayStatusItem(item, now)) || [] };
    }

    /**
     * @summary 获取用户月度考勤详情
     * @desc 先检查token，然后随机生成考勤详情。
     *
     * @param {AxiosRequest<null>} request 请求参数（实际无需参数，而是通过query参数传入）
     *
     * @note query参数：startTime, endTime
     *
     * @returns {HttpResponse<null> | PersonalReportResult} 考勤详情结果或错误信息
     * */
    // @ts-ignore
    @route("/report/user/monthly-attendance-detail", "GET")
    getMonthlyAttendanceDetail(
        request: MonthlyAttendanceDetailRequest
    ): RouteReturn<MonthlyAttendanceDetailResponse, [ParamsErrorResponse, UnauthorizedResponse]> {
        if (!request.query) return { code: 400, msg: "参数错误", data: null };

        const info = MockServer.parseToken(request);
        if (!info) return { code: 401, msg: "请先登录", data: null };

        // 解析查询区间
        const { startTime, endTime } = request.query;
        const startDate = new Date(startTime);
        const endDate = new Date(endTime);

        // 收集区间内的数据
        const result: MonthlyAttendanceDetailInfo[] = [];

        for (const [dateKey, dayData] of this.monthlyData.entries()) {
            const currentDate = new Date(dateKey);
            if (currentDate >= startDate && currentDate <= endDate) {
                if (this.isFutureDate(currentDate)) dayData.status = dayData.status.map(this.makeFutureStatus);

                result.push(dayData);
            }
        }

        // 按日期排序
        result.sort((a, b) => a.date.localeCompare(b.date));

        return { datas: result };
    }

    /* ==================== 统计相关 ==================== */

    /**
     * @summary 获取用户的本月考勤率
     * @desc 先检查token，然后随机生成考勤率。
     *
     * @param {AxiosRequest<null>} request 请求参数（实际无需参数）
     *
     * @returns {HttpResponse<null> | { personalRate: number; deptAvgRate: number }} 考勤率结果或错误信息
     * */
    // @ts-ignore
    @route("/statistic/user/attendance-rate", "GET")
    getAttendanceRate(request: EmptyRequest): RouteReturn<AttendanceRateResponse, [UnauthorizedResponse]> {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        return {
            personalRate: Math.floor(Math.random() * 30) + 70, // 70-100
            deptAvgRate: Math.floor(Math.random() * 20) + 75
        };
    }

    /**
     * @summary 获取公司月度打卡趋势
     * @desc 先检查token，然后随机生成打卡趋势。
     *
     * @param {AxiosRequest<null>} request 请求参数（实际无需参数）
     *
     * @returns {HttpResponse<null> | { dates: string[]; rates: number[] }} 打卡趋势结果或错误信息
     * */
    // @ts-ignore
    @route("/statistic/company/monthly-trend", "GET")
    getMonthlyTrend(request: EmptyRequest): RouteReturn<GetMonthlyTrendResponse, [UnauthorizedResponse]> {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth() + 1;
        const daysInMonth = new Date(year, month, 0).getDate();
        const dates: string[] = [];
        const rates: number[] = [];

        for (let i = 1; i <= daysInMonth; i++) {
            dates.push(`${month}/${i}`);
            rates.push(Math.floor(Math.random() * 40) + 60);
        }

        return { dates, rates };
    }

    /* ==================== 申请相关 ==================== */

    /**
     * @summary 获取待审批申请数量
     * @desc 先检查token，然后随机生成待审批申请数量。
     *
     * @param {AxiosRequest<null>} request 请求参数（实际无需参数）
     *
     * @returns {HttpResponse<null> | { count: number }} 待审批申请数量结果或错误信息
     * */
    // @ts-ignore
    @route("/application/pending-approval-count", "GET")
    getPendingApprovalCount(request: EmptyRequest): RouteReturn<{ count: number }, [UnauthorizedResponse]> {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        return { count: Math.floor(Math.random() * 5) };
    }

    /**
     * @summary 提交申请
     * @desc 先检查token，处理后返回提交结果。
     *
     * @param {AxiosRequest<SubmitApplicationData>} request 请求参数
     *
     * @returns {HttpResponse<null> | any} 提交结果或错误信息
     * */
    // @ts-ignore
    @route("/application/submit", "POST")
    applicationCreate(request: ApplicationCreateRequest): RouteReturn<ApplicationCreateResponse, [UnauthorizedResponse]> {
        const userId = this.getCurrentUserId(request);
        if (!userId) return { code: 401, msg: "请先登录", data: null };

        const { data } = request.body;
        const newApp = {
            appId: Date.now() + Math.floor(Math.random() * 10000),
            ...data,
            status: 0, // 待审批
            createTime: new Date().toISOString()
        };

        const userApps = this.getUserApplications(userId);
        userApps.unshift(newApp); // 最新的在前

        return newApp;
    }

    /**
     * @summary 获取用户的申请列表
     * @desc 先检查token，然后随机生成申请列表。
     *
     * @param {AxiosRequest<null>} request 请求参数（实际无需参数）
     *
     * @returns {HttpResponse<null> | MyApplicationItem[]} 申请列表结果或错误信息
     * */
    // @ts-ignore
    @route("/application/my-applications", "GET")
    getMyApplications(request: EmptyRequest): RouteReturn<GetApplicationsResponse, [UnauthorizedResponse]> {
        const userId = this.getCurrentUserId(request);
        if (!userId) return { code: 401, msg: "请先登录", data: null };

        const userApps = this.getUserApplications(userId);
        // 可选：按创建时间倒序排列
        return {
            list: userApps.sort((a, b) => new Date(b.createTime).getTime() - new Date(a.createTime).getTime()),
            total: userApps.length,
            page: 1,
            pageSize: 10,
            totalPages: 1
        };
    }

    /**
     * @summary 获取用户的某条申请详情
     * @desc 先检查token，然后随机生成申请详情。
     *
     * @param {AxiosRequest<number>} request 请求参数（实际为申请ID）
     *
     * @returns {HttpResponse<null> | MyApplicationItem} 申请详情结果或错误信息
     * */
    // @ts-ignore
    @route("/application/:appId/cancel", "PUT")
    cancelApplication(request: EmptyRequest): RouteReturn<any> {
        const userId = this.getCurrentUserId(request);
        if (!userId) return { code: 401, msg: "请先登录", data: null };

        const appId = parseInt(request.params.appId);
        const userApps = this.getUserApplications(userId);
        const appIndex = userApps.findIndex(a => a.appId === appId);

        if (appIndex !== -1 && userApps[appIndex].status === 0) {
            userApps[appIndex].status = 3; // 已撤销
            return null;
        }
        return { code: 400, msg: "无法撤销", data: null };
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
    getPendingApprovalList(request: EmptyRequest): RouteReturn<PendingApprovalListResponse, [UnauthorizedResponse]
    > {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        const types = ["请假", "加班", "外勤", "补卡"];
        const names = ["张三", "李四", "王五", "赵六"];
        const count = Math.floor(Math.random() * 4);

        const list = Array.from({ length: count }, (_, i) => ({
            appId: i + 1,
            applicantName: names[Math.floor(Math.random() * names.length)]!,
            appType: Math.floor(Math.random() * 4),
            createTime: new Date(Date.now() - Math.random() * 86400000).toISOString()
        }));

        return {
            list,
            total: list.length,
            page: 1,
            pageSize: 10,
            totalPages: 1
        };
    }

    /* ==================== 账号相关 ==================== */

    // @ts-ignore
    @route("/account/list", "GET")
    getAccountList(request: AccountListRequest): RouteReturn<AccountListResponse, [UnauthorizedResponse]> {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        const params = request.query;

        return {
            list: this.userList.map(u => {
                const { passwordHash, salt, ...rest } = u;

                return rest;
            }),
            total: this.userList.length,
            page: params.page,
            pageSize: params.size,
            totalPages: Math.ceil(this.userList.length / params.size)
        };
    }

    /* ==================== 打卡相关 ==================== */

    /**
     * @summary 进行打卡
     * @desc 先检查token，但模拟时不做实际打卡，只返回成功。
     *
     * @param {AxiosRequest<ClockData>} request 请求参数
     *
     * @returns {HttpResponse<null> | boolean} 打卡结果或错误信息
     * */
    // @ts-ignore
    @route("/clock/record", "POST")
    checkIn(request: ClockRequest): RouteReturn<boolean, [UnauthorizedResponse]> {
        const info = MockServer.parseToken(request);

        return info ? true : { code: 401, msg: "请先登录", data: null };
    }

    /* ==================== 其它 ==================== */

    /**
     * @summary 获取位置信息
     * @desc 先检查token，然后随机返回位置信息。
     *
     * @param {AxiosRequest<number>} request 请求参数（实际为位置ID）
     *
     * @returns {HttpResponse<null> | LocationInfoResult} 位置信息结果或错误信息
     * */
    // @ts-ignore
    @route("/location", "GET")
    getLocation(
        request: LocationInfoRequest
    ): RouteReturn<LocationInfoResponse, [UnauthorizedResponse, LocationNotExistsResponse]> {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        const locationId: typeof request.query = parseInt(request.query as unknown as string);

        const location = this.locations[locationId - 1];

        return location || { code: 404, msg: "位置信息不存在", data: null };
    }

    // @ts-ignore
    @route("/location-list", "GET")
    getLocationList(request: LocationListResult): RouteReturn<LocationListResponse, [UnauthorizedResponse]> {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        return {
            list: this.locations,
            total: this.locations.length,
            page: 1,
            pageSize: 10,
            totalPages: 1
        }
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
    upload(request: UploadRequest): RouteReturn<UploadResponse, [UnauthorizedResponse]> {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        const { data: file } = request.body;

        return "/file-url";
    }

    /**
     * @summary 获取通知列表
     * @desc 先检查token，然后随机返回通知列表。
     *
     * @param {AxiosRequest<null>} request 请求参数（实际无需参数）
     *
     * @returns {HttpResponse<null> | Array<{ id: number; title: string; publishTime: string }>} 通知列表结果或错误信息
     * */
    // @ts-ignore
    @route("/notices", "GET")
    getNotices(request: NoticesReqeust): RouteReturn<NoticesResponse, [UnauthorizedResponse]> {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        return {
            list: [
                { id: 1, title: "关于五一劳动节放假安排的通知", publishTime: "2026-04-18" },
                { id: 2, title: "考勤系统升级维护公告", publishTime: "2026-04-15" },
                { id: 3, title: "新员工入职培训通知", publishTime: "2026-04-10" }
            ],
            total: 3,
            page: 1,
            pageSize: 10,
            totalPages: 1
        };
    }

    /* ==================== 辅助方法 ==================== */

    static parseToken<T>(request: HttpRequest<T>): Nullable<{ uid: number; empNo: string }> {
        const authHeader = request.headers.authorization;

        const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

        if (token) {
            const [uid, empNo] = token.split("-");

            return { uid: Number(uid), empNo: empNo! };
        }

        return null;
    }

    /**
     * 生成一天内的所有打卡时段
     * @param date 目标日期
     * @returns 该日的打卡时段列表
     */
    private generateDayStatus(date: Date): TodayAttendanceStatusItem[] {
        const dayOfWeek = date.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) return [];

        const dayStart = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0));
        const dayEnd = new Date(
            Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 23, 59, 59, 999)
        );

        const segmentCount = Math.floor(Math.random() * 4) + 1; // 1-4个时段
        const timePairs = genRandomDatePairs(dayStart, dayEnd, segmentCount);

        return timePairs.map((pair, i) => {
            const state = randomEnumByWeightMap(StatusType, STATE_WEIGHT_MAP);

            // 构建符合 TodayStatusItem 的对象（根据需要可能是 Start/End/All 类型）
            return {
                locationId: Math.floor(Math.random() * this.locations.length),
                name: `打卡${i + 1}`,
                state: state,
                startTime: pair.start,
                endTime: pair.end
            };
        });
    }

    /**
     * 初始化整月打卡数据
     * @param year 年份
     * @param month 月份（1-12）
     */
    private initMonthlyData(year: number, month: number): void {
        const firstDay = new Date(year, month - 1, 1);
        const lastDay = new Date(year, month, 0);

        for (let d = firstDay; d <= lastDay; d.setDate(d.getDate() + 1)) {
            const currentDate = new Date(d);
            const dateKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(currentDate.getDate()).padStart(2, "0")}`;
            const dayStatus = this.generateDayStatus(currentDate);

            const clockTime =
                dayStatus.length > 0 ? dayStatus[0]!.startTime : new Date(currentDate.setHours(0, 0, 0, 0));

            this.monthlyData.set(dateKey, {
                date: dateKey,
                clockTime: clockTime,
                status: dayStatus
            });
        }
    }

    /**
     * 判断是否为未来日期（不包含今天）
     */
    private isFutureDate(date: Date): boolean {
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);
        return date.getTime() > today.getTime();
    }

    /**
     * 根据当前时间动态计算时段的状态
     * @param item 原始时段（state 为 NORMAL/LATE/ABSENT/VACATION）
     * @param now 当前时间
     * @returns 更新 state 后的时段
     */
    private computeTodayStatusItem(item: TodayAttendanceStatusItem, now: Date): TodayAttendanceStatusItem {
        const start = item.startTime as Date;
        const end = item.endTime as Date;

        if (now >= start && now <= end) return { ...item, state: StatusType.CURRENT };
        else if (now < start) return { ...item, state: StatusType.FUTURE };

        return item;
    }

    /**
     * 将时段状态设为 FUTURE（用于未来日期）
     */
    private makeFutureStatus(item: TodayAttendanceStatusItem): TodayAttendanceStatusItem {
        return { ...item, state: StatusType.FUTURE };
    }

    private getCurrentUserId(request: HttpRequestWithData<any>): number | null {
        const info = MockServer.parseToken(request);
        return info?.uid ?? null;
    }

    // 辅助方法：获取当前用户的申请列表（懒创建）
    private getUserApplications(userId: number): any[] {
        if (!this.userApplications.has(userId)) this.userApplications.set(userId, []);

        return this.userApplications.get(userId)!;
    }

    private generateRandomApplication(userId: number, index: number): any {
        const appTypes = [
            ApplicationType.LEAVE,
            ApplicationType.OVERTIME,
            ApplicationType.FIELD_WORK,
            ApplicationType.MAKEUP
        ];
        const appType = randomChoice(appTypes)!;
        const now = new Date();
        const startTime = randomTodayTime();
        let endTime = timeOffset(startTime, 2 * 60 * 60 * 1000); // 默认2小时
        let extraFields: any = {};

        switch (appType) {
            case ApplicationType.LEAVE:
                extraFields.leaveType = randomEnumByWeightMap(LeaveType, {
                    [LeaveType.ANNUAL]: 5,
                    [LeaveType.SICK]: 3,
                    [LeaveType.PERSONAL]: 2
                });
                endTime = timeOffset(startTime, 24 * 60 * 60 * 1000 * randomChoice([1, 2, 3])!); // 1-3天
                break;
            case ApplicationType.OVERTIME:
                extraFields.compensation = randomChoice([CompensationType.MONEY, CompensationType.TIME_OFF]);
                break;
            case ApplicationType.FIELD_WORK:
                extraFields.fieldworkLocation = `客户现场${Math.floor(Math.random() * 10) + 1}`;
                break;
            case ApplicationType.MAKEUP:
                extraFields.makeupDate = new Date(startTime).toISOString().slice(0, 10);
                extraFields.makeupPeriod = randomChoice([MakeupPeriod.MORNING, MakeupPeriod.AFTERNOON]);
                // 补卡申请的开始和结束时间通常相同（某个时间点）
                endTime = startTime;
                break;
        }

        const statusWeights = [0.5, 0.3, 0.15, 0.05];
        const status = randomEnumByWeightMap(
            ApplicationStatus,
            statusWeights.reduce((acc, w, i) => ({ ...acc, [i]: w }), {})
        );

        return {
            appId: userId * 10000 + index,
            appType,
            startTime: startTime.toISOString(),
            endTime: endTime.toISOString(),
            reason: `这是第${index}条${["请假", "加班", "外勤", "补卡"][appType - 1]}申请，请审批。`,
            attachmentUrl: Math.random() > 0.7 ? "/uploads/demo.pdf" : "",
            status,
            createTime: timeOffset(startTime, -randomChoice([1, 2, 3, 4, 5])! * 24 * 60 * 60 * 1000).toISOString(),
            ...extraFields
        };
    }
}

export default MockServer.export();
