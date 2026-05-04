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

import { genRandomDatePairs, randomEnumByWeightMap } from "@/utils";
import { MockServerBase, route as mockRoute } from "@/mock/common";
import { type HttpResponse, type PersonalReportData, type PersonalReportResult, StatusType } from "@/types/common";
import type {
    AttendanceRateResult,
    FetchUserInfoResult,
    PersonalReportInfo,
    RawTodayStatusItem,
    LocationInfoResult,
    TodayStatusResult,
    TodayStatusItem,
    LocationInfo,
    HttpRequest,
    LoginResult,
    ClockData,
    LoginData,
    Nullable,
    UserInfo
} from "@/types/common";

type AxiosRequest<T = unknown> = HttpRequest<{
    data: T;
}>;

interface DbUserInfo extends UserInfo {
    passwordHash: string;
    salt: string;
}

type RouteReturn<T> = T | HttpResponse<null>;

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
    private userList: DbUserInfo[] = [];

    private monthlyData: Map<string, PersonalReportInfo> = new Map();
    private readonly locations: LocationInfo[] = [];

    private readonly now = new Date();

    constructor() {
        super();
        this.userList.push({
            empNo: "EXP20260001",
            passwordHash: "c4318372f98f4c46ed3a32c16ee4d7a76c832886d887631c0294b3314f34edf1aslidf",
            salt: "aslidf",
            employeeId: 0,
            name: "edocsitahw",
            role: 0,
            deptId: 0,
            deptName: "t"
        });

        this.initMonthlyData(this.now.getFullYear(), this.now.getMonth() + 1);

        this.locations = Array.from({ length: 10 }).map((_, i) => ({
            id: i + 1,
            longitude: Math.random() * 180,
            latitude: Math.random() * 90,
            radius: Math.random() * 900 + 100,
            address: `地址${i + 1}`,
            name: `位置${i + 1}`
        }));
    }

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
    login(request: AxiosRequest<LoginData>): RouteReturn<LoginResult> {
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

    // @ts-ignore
    @route("/user/info", "POST")
    fetchUserInfo(request: AxiosRequest<null>): RouteReturn<FetchUserInfoResult> {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        const { uid, empNo } = info;

        const userInfo = this.userList.find(ui => ui.empNo === empNo);

        return userInfo || { code: 404, msg: "用户不存在", data: null };
    }

    /**
     * @summary 获取用户今日打卡状态
     * @desc 先检查token，然后随机生成打卡状态。
     *
     * @param {AxiosRequest<null>} request 请求参数（实际无需参数）
     *
     * @returns {HttpResponse<null> | TodayStatusResult} 打卡状态结果或错误信息
     * */
    // @ts-ignore
    @route("/clock/today-status", "POST")
    getTodayStatus(request: AxiosRequest<null>): RouteReturn<TodayStatusResult> {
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

    // @ts-ignore
    @route("/clock/location", "POST")
    getLocation(request: AxiosRequest<number>): RouteReturn<LocationInfoResult> {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        const location = this.locations[request.body.data - 1];

        return location || { code: 404, msg: "位置不存在", data: null };
    }

    // @ts-ignore
    @route("/clock/record", "POST")
    checkIn(request: AxiosRequest<ClockData>): RouteReturn<boolean> {
        const info = MockServer.parseToken(request);

        return info ? true : { code: 401, msg: "请先登录", data: null };
    }

    /**
     * @summary 获取用户的本月考勤率
     * @desc 先检查token，然后随机生成考勤率。
     *
     * @param {AxiosRequest<null>} request 请求参数（实际无需参数）
     *
     * @returns {HttpResponse<null> | { personalRate: number; deptAvgRate: number }} 考勤率结果或错误信息
     * */
    // @ts-ignore
    @route("/home/attendance-rate", "GET")
    getAttendanceRate(request: AxiosRequest<null>): RouteReturn<AttendanceRateResult> {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        return {
            personalRate: Math.floor(Math.random() * 30) + 70, // 70-100
            deptAvgRate: Math.floor(Math.random() * 20) + 75
        };
    }

    // @ts-ignore
    @route("/report/personal", "GET")
    getPersonalReport(request: AxiosRequest<null>): RouteReturn<PersonalReportResult> {
        const data = request.query as unknown as PersonalReportData;
        if (!data) return { code: 400, msg: "参数错误", data: null };

        const info = MockServer.parseToken(request);
        if (!info) return { code: 401, msg: "请先登录", data: null };

        // 解析查询区间
        const { startTime, endTime } = data;
        const startDate = new Date(startTime);
        const endDate = new Date(endTime);

        // 收集区间内的数据
        const result: PersonalReportInfo[] = [];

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

    /**
     * @summary 获取待审批申请数量
     * @desc 先检查token，然后随机生成待审批申请数量。
     *
     * @param {AxiosRequest<null>} request 请求参数（实际无需参数）
     *
     * @returns {HttpResponse<null> | { count: number }} 待审批申请数量结果或错误信息
     * */
    // @ts-ignore
    @route("/home/pending-approval-count", "GET")
    getPendingApprovalCount(request: AxiosRequest<null>): RouteReturn<{ count: number }> {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        return { count: Math.floor(Math.random() * 5) };
    }

    // @ts-ignore
    @route("/application/pending-list", "GET")
    getPendingApprovalList(request: AxiosRequest<null>): RouteReturn<
        Array<{
            appId: number;
            applicantName: string;
            appType: number;
            createTime: string;
        }>
    > {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        const types = ["请假", "加班", "外勤", "补卡"];
        const names = ["张三", "李四", "王五", "赵六"];
        const count = Math.floor(Math.random() * 4);

        return Array.from({ length: count }, (_, i) => ({
            appId: i + 1,
            applicantName: names[Math.floor(Math.random() * names.length)]!,
            appType: Math.floor(Math.random() * 4),
            createTime: new Date(Date.now() - Math.random() * 86400000).toISOString()
        }));
    }

    // @ts-ignore
    @route("/home/notices", "GET")
    getNotices(request: AxiosRequest<null>): RouteReturn<Array<{ id: number; title: string; publishTime: string }>> {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        return [
            { id: 1, title: "关于五一劳动节放假安排的通知", publishTime: "2026-04-18" },
            { id: 2, title: "考勤系统升级维护公告", publishTime: "2026-04-15" },
            { id: 3, title: "新员工入职培训通知", publishTime: "2026-04-10" }
        ];
    }

    // @ts-ignore
    @route("/home/monthly-trend", "GET")
    getMonthlyTrend(request: AxiosRequest<null>): RouteReturn<{ dates: string[]; rates: number[] }> {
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
    private generateDayStatus(date: Date): TodayStatusItem[] {
        const dayOfWeek = date.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) return [];

        const dayStart = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0));
        const dayEnd = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 23, 59, 59, 999));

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
    private computeTodayStatusItem(item: TodayStatusItem, now: Date): TodayStatusItem {
        const start = item.startTime as Date;
        const end = item.endTime as Date;

        if (now >= start && now <= end) return { ...item, state: StatusType.CURRENT };
        else if (now < start) return { ...item, state: StatusType.FUTURE };

        return item;
    }

    /**
     * 将时段状态设为 FUTURE（用于未来日期）
     */
    private makeFutureStatus(item: TodayStatusItem): TodayStatusItem {
        return { ...item, state: StatusType.FUTURE };
    }
}

export default MockServer.export();
