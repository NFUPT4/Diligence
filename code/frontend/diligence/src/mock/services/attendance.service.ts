/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file attendance.service.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/18 18:57
 * @desc 考勤服务类
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * @todo
 * 1. 实现缓存，但更新触发重置缓存
 * */
import { Application, AttendanceRule, ClockRecord } from "@/mock/entities";
import { RuleTotal } from "@/mock/entities/ruleTotal";
import { RuleSlot } from "@/mock/entities/ruleSlot";
import {
    applicationRepo,
    clockRecordRepo,
    workSessionRepo,
    ruleSlotsRepo,
    ruleTotalRepo,
    employeeRepo
} from "@/mock/dataSource";
import type {
    AttendanceStatusDailyTotalItem,
    RawDailyAttendanceStatusItem,
    MonthlyAttendanceDetailInfo,
    DailyAttendanceStatusItem
} from "@/types/api";
import {
    ApplicationStatus,
    ApplicationType,
    ClockStateType,
    type Nullable,
    StatusType,
    RuleType
} from "@/types/common";
import {
    timesIncludeDuration,
    durationInDuration,
    timeInDuration,
    toDate
} from "@/utils";


export default class AttendanceService {
    /**
     * 获取用户指定日期的考勤状态（支持多时段和总时长两种规则）
     * @param employeeId 员工ID
     * @param date 日期
     * @returns 多时段规则返回 RawDailyAttendanceStatusItem[]，总时长规则返回 AttendanceStatusDailyTotalItem
     */
    async getDailyAttendanceStatus(
        employeeId: number,
        date: Date | string
    ): Promise<Nullable<Array<RawDailyAttendanceStatusItem> | AttendanceStatusDailyTotalItem>> {
        const targetDate = toDate(date);
        const targetDateStr = targetDate.toISOString().slice(0, 10);
        const now = new Date();

        // 获取用户考勤规则
        const rule = await this.getUserRule(employeeId);

        if (!rule) return null;

        // 获取当天的请假申请（已通过且未过期）
        const leaveApplications = await this.getApprovedLeaveApplications(employeeId, targetDate);

        // 获取当天的打卡记录（自动补录过去日期的缺失记录）
        const clockRecords = await this.ensureAndGetClockRecords(employeeId, targetDateStr);

        const isToday = targetDateStr === now.toISOString().slice(0, 10);
        const isFuture = targetDate > now;

        // 根据规则类型分别处理
        if (rule.ruleType === RuleType.MULTI_SLOT) {
            const slots = await this.getRuleSlots(rule.ruleId);

            if (!slots.length) return [];

            const result: RawDailyAttendanceStatusItem[] = [];

            for (const slot of slots) {
                // 确定时段状态
                let state: ClockStateType;
                const slotStart = new Date(`${targetDateStr}T${slot.startTime}`);
                const slotEnd = new Date(`${targetDateStr}T${slot.endTime}`);

                const recordsInSlot = clockRecords.filter(record =>
                    timeInDuration(record.clockTime, slotStart, slotEnd)
                );

                // 检查请假覆盖
                const isOnLeave = leaveApplications.some(
                    app =>
                        timeInDuration(targetDate, app.startTime, app.endTime) &&
                        durationInDuration(
                            { start: slot.startTime, end: slot.endTime },
                            { start: app.startTime, end: app.endTime }
                        )
                );

                // 1. 请假覆盖优先
                if (isOnLeave) state = ClockStateType.VACATION;
                // 2. 有打卡记录 -> 根据打卡时间判定正常/迟到
                else if (recordsInSlot.length > 0) {
                    const firstClock = recordsInSlot.reduce((min, curr) =>
                        curr.clockTime < min.clockTime ? curr : min
                    );
                    const lateThreshold = rule.lateMinutes || 30;
                    const deadline = new Date(slotStart.getTime() + lateThreshold * 60000);

                    state = firstClock.clockTime > deadline ? ClockStateType.LATE : ClockStateType.NORMAL;
                }
                // 3. 无打卡记录，根据日期和时间段状态判断
                else if (isFuture) state = ClockStateType.FUTURE;
                else if (isToday)
                    if (now < slotStart) state = ClockStateType.FUTURE;
                    else if (now < slotEnd) state = ClockStateType.CURRENT;
                    else state = ClockStateType.ABSENT;
                // 今日时段已结束且无打卡
                else
                    // 过去日期且无打卡
                    state = ClockStateType.ABSENT;

                result.push({
                    locationId: slot.locationId,
                    name: slot.slotName,
                    state,
                    startTime: slotStart.toLocaleString(),
                    endTime: slotEnd.toLocaleString()
                });
            }

            return result;
        } else if (rule.ruleType === RuleType.TOTAL_HOURS) {
            const totalRule = await this.getRuleTotal(rule.ruleId);

            if (!totalRule) return null;

            // 检查是否全天请假（或覆盖核心时段）
            const isFullDayLeave = leaveApplications.some(app =>
                durationInDuration({ start: targetDate, end: targetDate }, { start: app.startTime, end: app.endTime })
            );

            if (isFullDayLeave)
                return {
                    times: totalRule.times,
                    coreHours: totalRule.coreHours,
                    state: ClockStateType.VACATION
                };

            // 计算实际工作总时长（基于 WorkSession 或从打卡记录推算）
            const workSessions = await workSessionRepo.find({
                where: { employeeId, clockDate: targetDateStr, isValid: true }
            });

            let actualMinutes = 0;

            if (workSessions.length)
                actualMinutes = workSessions.reduce((sum, ws) => sum + ws.total, 0);

            else {
                // 若无 WorkSession，简单使用打卡记录时间跨度（可能需要更精确，此处简化）
                const sortedRecords = [...clockRecords].sort((a, b) => a.clockTime.getTime() - b.clockTime.getTime());

                if (sortedRecords.length >= 2) {
                    const first = sortedRecords[0].clockTime;
                    const last = sortedRecords[sortedRecords.length - 1].clockTime;

                    actualMinutes = (last.getTime() - first.getTime()) / 60000;
                } else if (sortedRecords.length === 1)
                    // 单次打卡无法计算时长，默认不足
                    actualMinutes = 0;

            }

            // 判断核心时段是否覆盖
            let coreCovered = true;

            if (totalRule.coreHours) {
                const coreStart = toDate(`${targetDateStr} ${totalRule.coreHours}`);
                const coreEnd = toDate(`${targetDateStr} 23:59:59`); // 核心时段结束？实际上 coreHours 可能只是一个时间点，表示要求在该时间之后有打卡？根据字段定义模糊，暂不严格

                coreCovered = timesIncludeDuration(
                    clockRecords.map(r => r.clockTime),
                    { start: coreStart, end: coreEnd }
                );
            }

            let state: ClockStateType;

            if (isFuture)
                state = ClockStateType.FUTURE;
            else if (isToday)
                // 今日未完成，状态为 CURRENT
                state = ClockStateType.CURRENT;
            else {
                // 过去日期判断是否达标
                const requiredMinutes = totalRule.times;

                if (actualMinutes >= requiredMinutes && coreCovered)
                    state = ClockStateType.NORMAL;
                else
                    state = ClockStateType.ABSENT;

            }

            return {
                times: totalRule.times,
                coreHours: totalRule.coreHours,
                state
            };
        }

        return null;
    }

    /**
     * 获取指定日期范围内每天的考勤详情（用于月度报表）
     * @param employeeId 员工ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     */
    async getDurationAttendanceDetail(
        employeeId: number,
        startDate: Date,
        endDate: Date
    ): Promise<MonthlyAttendanceDetailInfo[]> {
        const result: MonthlyAttendanceDetailInfo[] = [];

        while (startDate <= endDate) {
            const dateStr = startDate.toISOString().slice(0, 10);
            const status = await this.getDailyAttendanceStatus(employeeId, startDate);
            const clockRecords = await clockRecordRepo.find({
                where: { employeeId, clockDate: dateStr },
                order: { clockTime: "ASC" }
            });

            // 取第一次打卡时间作为当日打卡时间（展示用）
            const firstClock = clockRecords.length ? clockRecords[0].clockTime : null;

            // 根据规则类型转换状态数据结构
            let processedStatus: DailyAttendanceStatusItem[] = [];

            if (status && !Array.isArray(status))
                // 总时长规则返回单项，需要转为统一数组格式（前端可能需要兼容，此处简单包装）
                processedStatus = [
                    {
                        locationId: 0,
                        name: "总时长考勤",
                        state: status.state,
                        startTime: new Date(dateStr),
                        endTime: new Date(dateStr)
                    }
                ];

            else if (Array.isArray(status))
                processedStatus = status.map(item => ({
                    ...item,
                    state: item.state,
                    startTime: new Date(item.startTime),
                    endTime: new Date(item.endTime)
                }));

            result.push({
                date: dateStr,
                clockTime: firstClock || new Date(dateStr),
                status: processedStatus
            });

            startDate.setDate(startDate.getDate() + 1);
        }

        return result;
    }

    /**
     * 确保某天的打卡记录完整（若为过去日期则自动补录缺失记录）
     * @param employeeId 员工ID
     * @param date 日期字符串 YYYY-MM-DD
     * @returns 该天所有打卡记录（包含补录的）
     */
    async ensureAndGetClockRecords(employeeId: number, date: string): Promise<ClockRecord[]> {
        const targetDate = new Date(date);
        const now = new Date();
        const todayStr = now.toISOString().slice(0, 10);

        // 仅对过去日期进行自动补录（今天及未来不做补录，因为用户还可能打卡）
        if (date < todayStr) {
            await this.autoFillMissingRecords(employeeId, date);
        }

        return await clockRecordRepo.find({
            where: { employeeId, clockDate: date },
            order: { clockTime: "ASC" }
        });
    }

    /**
     * 自动补录缺失的打卡记录（缺卡或请假）
     * @param employeeId 员工ID
     * @param dateStr 日期字符串 YYYY-MM-DD
     */
    private async autoFillMissingRecords(employeeId: number, dateStr: string) {
        const targetDate = new Date(dateStr);
        const rule = await this.getUserRule(employeeId);

        if (!rule) return;

        const leaveApps = await this.getApprovedLeaveApplications(employeeId, targetDate);
        const existingRecords = await clockRecordRepo.find({ where: { employeeId, clockDate: dateStr } });

        if (rule.ruleType === RuleType.MULTI_SLOT) {
            const slots = await this.getRuleSlots(rule.ruleId);

            for (const slot of slots) {
                const slotStart = toDate(slot.startTime);
                const slotEnd = toDate(slot.endTime);
                const hasRecord = existingRecords.some(record => timeInDuration(record.clockTime, slotStart, slotEnd));

                if (hasRecord) continue;

                // 检查该时段是否被请假覆盖
                const isCoveredByLeave = leaveApps.some(app =>
                    durationInDuration({ start: slotStart, end: slotEnd }, { start: app.startTime, end: app.endTime })
                );

                const newRecord = new ClockRecord();

                newRecord.employeeId = employeeId;

                newRecord.clockDate = dateStr;
                newRecord.clockTime = isCoveredByLeave ? slotStart : slotEnd; // 请假时段用开始时间，缺卡用时段的结束时间

                newRecord.longitude = null;

                newRecord.latitude = null;

                newRecord.location = slot.locationId.toString();
                newRecord.isValid = true;
                newRecord.status = isCoveredByLeave ? ClockStateType.VACATION : ClockStateType.ABSENT;
                await clockRecordRepo.save(newRecord);
            }
        } else if (rule.ruleType === RuleType.TOTAL_HOURS) {
            const totalRule = await this.getRuleTotal(rule.ruleId);

            if (!totalRule) return;

            // 检查是否全天请假
            const isFullDayLeave = leaveApps.some(app =>
                durationInDuration({ start: targetDate, end: targetDate }, { start: app.startTime, end: app.endTime })
            );

            if (isFullDayLeave) {
                // 生成一条请假记录
                if (!existingRecords.some(r => r.status === ClockStateType.VACATION)) {
                    const vacRecord = new ClockRecord();

                    vacRecord.employeeId = employeeId;
                    vacRecord.clockDate = dateStr;
                    vacRecord.clockTime = targetDate;
                    vacRecord.isValid = true;
                    vacRecord.status = ClockStateType.VACATION;
                    await clockRecordRepo.save(vacRecord);
                }

                return;
            }

            // 基于 WorkSession 或打卡记录计算实际时长
            let actualMinutes = 0;
            const sessions = await workSessionRepo.find({ where: { employeeId, clockDate: dateStr, isValid: true } });

            if (sessions.length)
                actualMinutes = sessions.reduce((sum, s) => sum + s.total, 0);

            else if (existingRecords.length >= 2) {
                const sorted = [...existingRecords].sort((a, b) => a.clockTime.getTime() - b.clockTime.getTime());
                const first = sorted[0].clockTime;
                const last = sorted[sorted.length - 1].clockTime;

                actualMinutes = (last.getTime() - first.getTime()) / 60000;
            }

            if (actualMinutes < totalRule.times) {
                // 生成缺卡记录
                const absentRecord = new ClockRecord();

                absentRecord.employeeId = employeeId;
                absentRecord.clockDate = dateStr;
                absentRecord.clockTime = new Date(`${dateStr} 23:59:59`);
                absentRecord.isValid = true;
                absentRecord.status = ClockStateType.ABSENT;
                await clockRecordRepo.save(absentRecord);
            }
        }
    }

    // ========== 辅助方法 ==========

    /**
     * 获取员工的考勤规则（通过考勤组关联）
     */
    private async getUserRule(employeeId: number): Promise<AttendanceRule | null> {
        const employee = await employeeRepo.findOne({
            where: { employeeId },
            relations: ["attendanceGroup", "attendanceGroup.rule"]
        });

        if (!employee) return null;

        const attendanceGroup = await employee.attendanceGroup;

        if (!attendanceGroup) return null;

        const rule = await attendanceGroup.rule;

        return rule || null;
    }

    /**
     * 获取多时段打卡规则的所有时段
     */
    private async getRuleSlots(ruleId: number): Promise<RuleSlot[]> {
        return await ruleSlotsRepo.find({
            where: { ruleId, state: StatusType.ENABLED },
            order: { startTime: "ASC" }
        });
    }

    /**
     * 获取总时长打卡规则的详细配置
     */
    private async getRuleTotal(ruleId: number): Promise<RuleTotal | null> {
        return await ruleTotalRepo.findOne({ where: { ruleId, state: StatusType.ENABLED } });
    }

    /**
     * 获取某天已通过且未过期的请假申请（包括覆盖该天的）
     */
    private async getApprovedLeaveApplications(employeeId: number, date: Date): Promise<Application[]> {
        const dateStr = date.toISOString().slice(0, 10);
        const startOfDay = new Date(`${dateStr} 00:00:00`);
        const endOfDay = new Date(`${dateStr} 23:59:59`);

        return await applicationRepo
            .createQueryBuilder("app")
            .where("app.employeeId = :employeeId", { employeeId })
            .andWhere("app.appType = :leaveType", { leaveType: ApplicationType.LEAVE })
            .andWhere("app.status = :approved", { approved: ApplicationStatus.APPROVED })
            .andWhere("app.expired = :expired", { expired: false })
            .andWhere("app.startTime <= :endOfDay AND app.endTime >= :startOfDay", { startOfDay, endOfDay })
            .getMany();
    }

    async getDurationStatistics(employeeId: number, startDate: Date, endDate: Date) {
        // 1. 获取员工考勤规则
        const rule = await this.getUserRule(employeeId);

        if (!rule)
            return { actualDays: 0, normalDays: 0, lateDays: 0, earlyDays: 0, absentDays: 0 };


        // 2. 批量获取日期范围内的打卡记录
        const dateRange: string[] = [];

        let current = new Date(startDate);

        while (current <= endDate) {
            dateRange.push(current.toISOString().slice(0, 10));
            current.setDate(current.getDate() + 1);
        }

        const clockRecords = await clockRecordRepo
            .createQueryBuilder('c')
            .where('c.employeeId = :employeeId', { employeeId })
            .andWhere('c.clockDate IN (:...dates)', { dates: dateRange })
            .orderBy('c.clockDate', 'ASC')
            .addOrderBy('c.clockTime', 'ASC')
            .getMany();

        // 按日期分组打卡记录
        const recordsByDate = new Map<string, ClockRecord[]>();

        for (const record of clockRecords) {
            if (!recordsByDate.has(record.clockDate)) recordsByDate.set(record.clockDate, []);
            recordsByDate.get(record.clockDate)!.push(record);
        }

        // 3. 批量获取日期范围内的请假申请（已通过且未过期）
        const leaveApps = await applicationRepo
            .createQueryBuilder('app')
            .where('app.employeeId = :employeeId', { employeeId })
            .andWhere('app.appType = :leaveType', { leaveType: ApplicationType.LEAVE })
            .andWhere('app.status = :approved', { approved: ApplicationStatus.APPROVED })
            .andWhere('app.expired = :expired', { expired: false })
            .andWhere('app.startTime <= :endOfRange AND app.endTime >= :startOfRange', {
                startOfRange: startDate,
                endOfRange: endDate
            })
            .getMany();

        // 将请假申请按日期索引（覆盖全天的请假）
        const leaveByDate = new Map<string, boolean>();

        for (const leave of leaveApps) {
            const leaveStart = new Date(leave.startTime);
            const leaveEnd = new Date(leave.endTime);
            const d = new Date(Math.max(leaveStart.getTime(), startDate.getTime()));

            while (d <= leaveEnd && d <= endDate) {
                const dateStr = d.toISOString().slice(0, 10);

                leaveByDate.set(dateStr, true);
                d.setDate(d.getDate() + 1);
            }
        }

        // 4. 获取多时段规则的时段配置（如果是多时段规则）
        let slots: RuleSlot[] = [];
        let totalRule: RuleTotal | null = null;

        if (rule.ruleType === RuleType.MULTI_SLOT)
            slots = await ruleSlotsRepo.find({
                where: { ruleId: rule.ruleId, state: StatusType.ENABLED },
                order: { startTime: 'ASC' }
            });
        else
            totalRule = await ruleTotalRepo.findOne({ where: { ruleId: rule.ruleId, state: StatusType.ENABLED } });

        // 5. 遍历日期范围统计
        let actualDays = 0, normalDays = 0, lateDays = 0, earlyDays = 0, absentDays = 0;

        for (const dateStr of dateRange) {
            const date = new Date(dateStr);
            const isToday = dateStr === new Date().toISOString().slice(0, 10);
            const isFuture = date > new Date();

            // 处理多时段规则
            if (rule.ruleType === RuleType.MULTI_SLOT && slots.length) {
                let hasAttendance = false;
                let isAbsent = true;
                let isLate = false;
                let isNormal = false;
                const isLeave = leaveByDate.has(dateStr);

                for (const slot of slots) {
                    const slotStart = new Date(`${dateStr}T${slot.startTime}`);
                    const slotEnd = new Date(`${dateStr}T${slot.endTime}`);
                    const recordsInSlot = (recordsByDate.get(dateStr) || []).filter(record =>
                        record.clockTime >= slotStart && record.clockTime <= slotEnd
                    );

                    // 请假覆盖优先
                    if (isLeave) {
                        hasAttendance = true; // 请假算实际出勤
                        break;
                    }

                    if (recordsInSlot.length > 0) {
                        const firstClock = recordsInSlot.reduce((min, curr) => curr.clockTime < min.clockTime ? curr : min);
                        const lateThreshold = rule.lateMinutes || 30;
                        const deadline = new Date(slotStart.getTime() + lateThreshold * 60000);

                        if (firstClock.clockTime > deadline)
                            isLate = true;
                        else
                            isNormal = true;

                        hasAttendance = true;
                        isAbsent = false;
                        break; // 只要有一个时段有打卡，当天就算出勤
                    } else if (isFuture || (isToday && new Date() < slotEnd))
                        // 未来或今日未结束的时段，不计入缺勤
                        isAbsent = false;
                    else
                        // 过去日期且该时段无打卡，标记缺勤，但不立即计数（可能其他时段有打卡）
                        if (!hasAttendance) isAbsent = true;
                }

                if (hasAttendance) {
                    actualDays++;
                    if (isNormal) normalDays++;
                    if (isLate) lateDays++;

                } else if (isAbsent && !isFuture && !(isToday && new Date() < new Date(`${dateStr}T23:59:59`)))
                    absentDays++;

            }
            // 处理总时长规则
            else if (rule.ruleType === RuleType.TOTAL_HOURS && totalRule) {
                const isLeave = leaveByDate.has(dateStr);

                if (isLeave) {
                    actualDays++;
                    continue;
                }

                const records = recordsByDate.get(dateStr) || [];
                let actualMinutes = 0;

                if (records.length >= 2) {
                    const sorted = [...records].sort((a, b) => a.clockTime.getTime() - b.clockTime.getTime());
                    const first = sorted[0].clockTime;
                    const last = sorted[sorted.length - 1].clockTime;

                    actualMinutes = (last.getTime() - first.getTime()) / 60000;
                } else if (records.length === 1)
                    actualMinutes = 0;


                // 核心时段覆盖检查（简化：假设核心时段为开始时间，要求有记录在核心时段之后）
                let coreCovered = true;

                if (totalRule.coreHours) {
                    const coreStart = new Date(`${dateStr} ${totalRule.coreHours}`);

                    coreCovered = records.some(r => r.clockTime >= coreStart);
                }

                const requiredMinutes = totalRule.times;

                if (!isFuture && !(isToday && new Date() < new Date(`${dateStr}T23:59:59`))) {
                    if (actualMinutes >= requiredMinutes && coreCovered) {
                        actualDays++;
                        normalDays++;
                    } else
                        absentDays++;

                } else if (isFuture || isToday) {
                    // 未来或今日未结束，不计入统计
                }
            }
        }

        return { actualDays, normalDays, lateDays, earlyDays, absentDays };
    }
}
