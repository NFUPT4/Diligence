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

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck

import { genRandomDatePairs, randomEnumByWeightMap } from "@/utils";
import { MockServerBase, route as mockRoute } from "@/mock/common";
import { StatusType } from "@/types/common";
import type {
    AttendanceRateResult,
    FetchUserInfoResult,
    LocationInfoResult,
    TodayStatusResult,
    LocationInfo,
    HttpRequest,
    LoginResult,
    ClockData,
    LoginData,
    Nullable,
    UserInfo,
    PersonalReportData,
    RawTodayStatusItem
} from "@/types/common";

type AxiosRequest<T = unknown> = HttpRequest<{
    data: T;
}>;

interface DbUserInfo extends UserInfo {
    passwordHash: string;
    salt: string;
}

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

    private monthlyClockData: Map<string, RawTodayStatusItem[]> = new Map();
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
    @route("/auth/login", "POST")
    login(request: AxiosRequest<LoginData>): HttpRequest<null> | LoginResult {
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

    @route("/user/info", "POST")
    fetchUserInfo(request: AxiosRequest<null>): HttpRequest<null> | FetchUserInfoResult {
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
     * @returns {HttpRequest<null> | TodayStatusResult} 打卡状态结果或错误信息
     * */
    @route("/clock/today-status", "POST")
    getTodayStatus(request: AxiosRequest<null>): HttpRequest<null> | TodayStatusResult {
        const info = MockServer.parseToken(request);
        if (!info) return { code: 401, msg: "请先登录", data: null };

        const todayKey = new Date().toISOString().split("T")[0];
        const todayStatus = this.monthlyClockData.get(todayKey) || [];

        return { status: todayStatus };
    }

    @route("/clock/location", "POST")
    getLocation(request: AxiosRequest<number>): HttpRequest<null> | LocationInfoResult {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        const location = this.locations[request.body.data - 1];

        return location || { code: 404, msg: "位置不存在", data: null };
    }

    @route("/clock/record", "POST")
    checkIn(request: AxiosRequest<ClockData>): HttpRequest<null> | HttpRequest<boolean> {
        const info = MockServer.parseToken(request);

        return info ? true : { code: 401, msg: "请先登录", data: null };
    }

    /**
     * @summary 获取用户的本月考勤率
     * @desc 先检查token，然后随机生成考勤率。
     *
     * @param {AxiosRequest<null>} request 请求参数（实际无需参数）
     *
     * @returns {HttpRequest<null> | { personalRate: number; deptAvgRate: number }} 考勤率结果或错误信息
     * */
    @route("/home/attendance-rate", "GET")
    getAttendanceRate(request: AxiosRequest<null>): HttpRequest<null> | AttendanceRateResult {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        return {
            personalRate: Math.floor(Math.random() * 30) + 70, // 70-100
            deptAvgRate: Math.floor(Math.random() * 20) + 75
        };
    }

    @route("/report/personal", "GET")
    getPersonalReport(request: AxiosRequest<null>): HttpRequest<null> | PersonalReportData {
        const data = request.query.data;
        if (!data) return { code: 400, msg: "参数错误", data: null };

        const info = MockServer.parseToken(request);
        if (!info) return { code: 401, msg: "请先登录", data: null };

        // 解析查询区间
        const { startTime, endTime }: { startTime: string; endTime: string } = JSON.parse(data);
        const startDate = new Date(startTime);
        const endDate = new Date(endTime);

        // 收集区间内的打卡记录
        const result: PersonalReportInfo[] = [];

        for (const [dateKey, dayRecords] of this.monthlyClockData.entries()) {
            const currentDate = new Date(dateKey);
            if (currentDate >= startDate && currentDate <= endDate) {
                // 将每天的原始记录转换为 PersonalReportInfo
                const convertedRecords = dayRecords.map(record => ({
                    ...record,
                    date: currentDate,
                    clockTime: new Date(record.startTime), // 使用开始时间作为打卡时间
                    startTime: new Date(record.startTime),
                    endTime: new Date(record.endTime),
                    state: record.state
                })) as PersonalReportInfo[];

                result.push(...convertedRecords);
            }
        }

        // 按日期和时间排序
        result.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());

        return { datas: result };
    }

    /**
     * @summary 获取待审批申请数量
     * @desc 先检查token，然后随机生成待审批申请数量。
     *
     * @param {AxiosRequest<null>} request 请求参数（实际无需参数）
     *
     * @returns {HttpRequest<null> | { count: number }} 待审批申请数量结果或错误信息
     * */
    @route("/home/pending-approval-count", "GET")
    getPendingApprovalCount(request: AxiosRequest<null>): HttpRequest<null> | { count: number } {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        return { count: Math.floor(Math.random() * 5) };
    }

    @route("/application/pending-list", "GET")
    getPendingApprovalList(request: AxiosRequest<null>):
        | HttpRequest<null>
        | Array<{
              appId: number;
              applicantName: string;
              appType: number;
              createTime: string;
          }> {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        const types = ["请假", "加班", "外勤", "补卡"];
        const names = ["张三", "李四", "王五", "赵六"];
        const count = Math.floor(Math.random() * 4);

        return Array.from({ length: count }, (_, i) => ({
            appId: i + 1,
            applicantName: names[Math.floor(Math.random() * names.length)],
            appType: Math.floor(Math.random() * 4),
            createTime: new Date(Date.now() - Math.random() * 86400000).toISOString()
        }));
    }

    @route("/home/notices", "GET")
    getNotices(
        request: AxiosRequest<null>
    ): HttpRequest<null> | Array<{ id: number; title: string; publishTime: string }> {
        const info = MockServer.parseToken(request);

        if (!info) return { code: 401, msg: "请先登录", data: null };

        return [
            { id: 1, title: "关于五一劳动节放假安排的通知", publishTime: "2026-04-18" },
            { id: 2, title: "考勤系统升级维护公告", publishTime: "2026-04-15" },
            { id: 3, title: "新员工入职培训通知", publishTime: "2026-04-10" }
        ];
    }

    @route("/home/monthly-trend", "GET")
    getMonthlyTrend(request: AxiosRequest<null>): HttpRequest<null> | { dates: string[]; rates: number[] } {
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
     * 生成某一天的所有打卡时段
     * @param date 目标日期
     * @returns 该日的打卡记录列表
     */
    private generateDayStatus(date: Date): RawTodayStatusItem[] {
        // 设置当天起始和结束时间
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);

        // 随机生成 1-4 个打卡时段
        const segmentCount = Math.floor(Math.random() * 4) + 1;
        const timePairs = genRandomDatePairs(dayStart, dayEnd, segmentCount);

        // 为每个时段生成状态记录
        return timePairs.map(pair => {
            const state = randomEnumByWeightMap(StatusType, STATE_WEIGHT_MAP);
            const locationId = Math.floor(Math.random() * this.locations.length) + 1;

            return {
                locationId,
                state: state as number, // 枚举值为数字
                startTime: pair.start.toISOString(),
                endTime: pair.end.toISOString()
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
            const dateKey = currentDate.toISOString().split("T")[0]; // YYYY-MM-DD
            this.monthlyClockData.set(dateKey, this.generateDayStatus(currentDate));
        }
    }
}

export default MockServer.export();
