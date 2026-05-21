/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file seed.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/19 22:48
 * @desc
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
// mock/seed.ts
import { hashPassword } from "@/utils/password";
import {
    attendanceGroupRepo,
    attendanceRuleRepo,
    applicationRepo,
    clockRecordRepo,
    workSessionRepo,
    departmentRepo,
    ruleTotalRepo,
    ruleSlotsRepo,
    employeeRepo,
    locationRepo,
    noticeRepo
} from "./dataSource";
import {
    ApplicationStatus,
    CompensationType,
    ApplicationType,
    WorkSessionType,
    ClockStateType,
    StatusType,
    LeaveType,
    RoleType,
    RuleType
} from "@/types/common";


export async function seedDatabase() {
    console.log("🌱 Seeding database with initial data...");

    // ==================== 1. 部门 ====================
    const deptTech = await departmentRepo.save({
        deptName: "技术部",
        parentId: null,
        deptLeaderId: null,
        status: 1
    });
    const deptHR = await departmentRepo.save({
        deptName: "人事部",
        parentId: deptTech.deptId,
        deptLeaderId: null,
        status: 1
    });
    const deptMarket = await departmentRepo.save({
        deptName: "市场部",
        parent: null,
        deptLeaderId: null,
        status: 1
    });

    // ==================== 2. 员工（先创建，再更新部门负责人） ====================
    // 管理员账号
    const adminEmp = await employeeRepo.save({
        empNo: "ADMIN001",
        passwordHash: await hashPassword("Admin123"),
        name: "系统管理员",
        gender: 1,
        phone: "13800000000",
        email: "admin@company.com",
        deptId: deptTech.deptId,
        role: RoleType.ADMIN,
        status: StatusType.ENABLED
    });

    // 技术部负责人
    const techLeader = await employeeRepo.save({
        empNo: "TECH001",
        passwordHash: await hashPassword("123456"),
        name: "张三",
        gender: 1,
        phone: "13811111111",
        email: "zhang.san@company.com",
        deptId: deptTech.deptId,
        role: RoleType.LEADER,
        status: StatusType.ENABLED
    });

    await departmentRepo.update(deptTech.deptId, { deptLeaderId: techLeader.employeeId });

    // 人事部负责人
    const hrLeader = await employeeRepo.save({
        empNo: "HR001",
        passwordHash: await hashPassword("123456"),
        name: "李四",
        gender: 0,
        phone: "13822222222",
        email: "li.si@company.com",
        deptId: deptHR.deptId,
        role: RoleType.LEADER,
        status: StatusType.ENABLED
    });

    await departmentRepo.update(deptHR.deptId, { deptLeaderId: hrLeader.employeeId });

    // 市场部负责人（普通员工，演示有负责人角色）
    const marketLeader = await employeeRepo.save({
        empNo: "MKT001",
        passwordHash: await hashPassword("123456"),
        name: "王五",
        gender: 1,
        phone: "13833333333",
        email: "wang.wu@company.com",
        deptId: deptMarket.deptId,
        role: RoleType.LEADER,
        status: StatusType.ENABLED
    });

    await departmentRepo.update(deptMarket.deptId, { deptLeaderId: marketLeader.employeeId });

    // 普通员工（技术部）
    const empTech1 = await employeeRepo.save({
        empNo: "EXP20260001",
        passwordHash: await hashPassword("Aa123456"),
        name: "测试员工",
        gender: 1,
        phone: "13844444444",
        email: "zhao.liu@company.com",
        deptId: deptTech.deptId,
        role: RoleType.EMPLOYEE,
        status: StatusType.ENABLED
    });
    const empTech2 = await employeeRepo.save({
        empNo: "EMP002",
        passwordHash: await hashPassword("Aa123456"),
        name: "孙七",
        gender: 0,
        phone: "13855555555",
        email: "sun.qi@company.com",
        deptId: deptTech.deptId,
        role: RoleType.EMPLOYEE,
        status: StatusType.ENABLED
    });

    // 人事部普通员工
    const empHR = await employeeRepo.save({
        empNo: "EMP003",
        passwordHash: await hashPassword("123456"),
        name: "周八",
        gender: 0,
        phone: "13866666666",
        email: "zhou.ba@company.com",
        deptId: deptHR.deptId,
        role: RoleType.EMPLOYEE,
        status: StatusType.ENABLED
    });

    // 市场部普通员工
    const empMarket = await employeeRepo.save({
        empNo: "EMP004",
        passwordHash: await hashPassword("123456"),
        name: "吴九",
        gender: 1,
        phone: "13877777777",
        email: "wu.jiu@company.com",
        deptId: deptMarket.deptId,
        role: RoleType.EMPLOYEE,
        status: StatusType.ENABLED
    });

    // ==================== 3. 考勤地点 ====================
    const locHeadquarters = await locationRepo.save({
        locName: "广州南方学院",
        address: "广州南方学院xxx地",
        latitude: 23.636837760273973,
        longitude: 113.6767921780822,
        radius: 500,
        status: 1
    });
    const locBranch = await locationRepo.save({
        locName: "研发中心",
        address: "上海市浦东新区张江高科技园区",
        longitude: 121.613,
        latitude: 31.197,
        radius: 150,
        status: 1
    });

    // ==================== 4. 考勤规则 ====================
    // 4.1 多时段规则（标准工时）
    const ruleMulti = await attendanceRuleRepo.save({
        ruleName: "标准工时制（多时段）",
        ruleType: RuleType.MULTI_SLOT,
        lateMinutes: 30,
        earlyMinutes: 30
    });

    // 多时段的具体时段（上午+下午）
    await ruleSlotsRepo.save([
        {
            ruleId: ruleMulti.ruleId,
            locationId: locHeadquarters.locId,
            slotName: "上午上班打卡",
            state: StatusType.ENABLED,
            startTime: "09:00:00",
            endTime: "12:00:00"
        },
        {
            ruleId: ruleMulti.ruleId,
            locationId: locHeadquarters.locId,
            slotName: "下午上班打卡",
            state: StatusType.ENABLED,
            startTime: "13:00:00",
            endTime: "23:59:00"
        }
    ]);

    // 4.2 总时长规则（弹性工作制）
    const ruleTotalType = await attendanceRuleRepo.save({
        ruleName: "弹性工作制（总时长）",
        ruleType: RuleType.TOTAL_HOURS,
        lateMinutes: 0,
        earlyMinutes: 0
    });

    await ruleTotalRepo.save({
        ruleId: ruleTotalType.ruleId,
        times: 8 * 60, // 8小时 = 480分钟
        coreHours: "10:00:00", // 核心时段开始时间
        state: StatusType.ENABLED
    });

    // ==================== 5. 考勤组 ====================
    // 技术部使用多时段规则，关联总部地点
    const groupTech = await attendanceGroupRepo.save({
        groupName: "技术部考勤组",
        rule: ruleMulti,
        department: deptTech,
        status: 1
    });

    // 关联地点（需要中间表，通过 save 后设置 locations）
    // TypeORM ManyToMany 需要额外保存关联，这里简化：直接更新 group 的 locations 属性
    await attendanceGroupRepo.save({
        ...groupTech,
        locations: [locHeadquarters, locBranch]
    });

    // 人事部使用弹性规则，仅总部地点
    const groupHR = await attendanceGroupRepo.save({
        groupName: "人事部考勤组",
        rule: ruleTotalType,
        department: deptHR,
        status: 1
    });

    await attendanceGroupRepo.save({
        ...groupHR,
        locations: [locHeadquarters]
    });

    // 市场部使用多时段规则，总部地点
    const groupMarket = await attendanceGroupRepo.save({
        groupName: "市场部考勤组",
        rule: ruleMulti,
        department: deptMarket,
        status: 1
    });

    await attendanceGroupRepo.save({
        ...groupMarket,
        locations: [locHeadquarters]
    });

    // 分配员工到考勤组
    await employeeRepo.update({ employeeId: techLeader.employeeId }, { attendanceGroup: groupTech });
    await employeeRepo.update({ employeeId: empTech1.employeeId }, { attendanceGroup: groupTech });
    await employeeRepo.update({ employeeId: empTech2.employeeId }, { attendanceGroup: groupTech });
    await employeeRepo.update({ employeeId: hrLeader.employeeId }, { attendanceGroup: groupHR });
    await employeeRepo.update({ employeeId: empHR.employeeId }, { attendanceGroup: groupHR });
    await employeeRepo.update({ employeeId: marketLeader.employeeId }, { attendanceGroup: groupMarket });
    await employeeRepo.update({ employeeId: empMarket.employeeId }, { attendanceGroup: groupMarket });

    // ==================== 6. 通知公告 ====================
    const today = new Date();
    const yesterday = new Date(today);

    yesterday.setDate(yesterday.getDate() - 1);
    await noticeRepo.save([
        {
            title: "关于启用新考勤系统的通知",
            content: "各位同事，新考勤系统已上线，请及时打卡。",
            publishTime: yesterday.toISOString().slice(0, 10),
            status: 1
        },
        {
            title: "五一放假安排",
            content: "5月1日至5月5日放假，请提前做好工作安排。",
            publishTime: today.toISOString().slice(0, 10),
            status: 1
        }
    ]);

    // ==================== 7. 申请数据 ====================
    // 技术部员工申请一条待审批的请假
    await applicationRepo.save({
        employeeId: empTech1.employeeId,
        appType: ApplicationType.LEAVE,
        startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2, 9, 0),
        endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2, 18, 0),
        reason: "处理私事",
        status: ApplicationStatus.PENDING,
        createTime: new Date(),
        expired: false,
        details: {
            leaveType: LeaveType.ANNUAL
        }
    });

    // 人事部员工申请一条已通过的加班
    await applicationRepo.save({
        employeeId: empHR.employeeId,
        appType: ApplicationType.OVERTIME,
        startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1, 19, 0),
        endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1, 22, 0),
        reason: "项目紧急",
        status: ApplicationStatus.APPROVED,
        createTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 3),
        expired: false,
        details: {
            compensation: CompensationType.MONEY
        }
    });

    // 市场部申请一条已驳回的外勤
    await applicationRepo.save({
        employeeId: empMarket.employeeId,
        appType: ApplicationType.FIELD_WORK,
        startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2, 10, 0),
        endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2, 16, 0),
        reason: "拜访客户",
        status: ApplicationStatus.REJECTED,
        createTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 5),
        expired: false,
        details: {
            fieldworkLocation: "客户现场",
        }
    });

    // ==================== 8. 打卡记录（最近几天） ====================
    const mockClock = async (empId: number, dateStr: string, times: string[], status: ClockStateType) => {
        for (const time of times) {
            await clockRecordRepo.save({
                employeeId: empId,
                clockDate: dateStr,
                clockTime: new Date(`${dateStr} ${time}`),
                longitude: 121.508,
                latitude: 31.235,
                location: locHeadquarters.locId.toString(),
                isValid: true,
                status: status
            });
        }
    };

    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    // 技术部员工：昨天正常打卡，今天上午已打卡（CURRENT）
    await mockClock(empTech1.employeeId, yesterdayStr, ["09:05:00", "13:10:00", "18:00:00"], ClockStateType.NORMAL);
//    await mockClock(empTech1.employeeId, todayStr, ["09:02:00"], ClockStateType.CURRENT);

    // 技术部员工2：昨天迟到
    await mockClock(empTech2.employeeId, yesterdayStr, ["09:45:00", "13:05:00", "18:00:00"], ClockStateType.LATE);
    // 今日未打卡 -> 自动补录时会产生 ABSENT，这里不主动插入，留给自动补录

    // 人事部员工：弹性工时，昨日总时长足够（用 WorkSession 模拟）
    // 插入一条工作时段记录
    await workSessionRepo.save({
        employeeId: empHR.employeeId,
        ruleId: ruleTotalType.ruleId,
        startTime: new Date(`${yesterdayStr} 09:00:00`),
        endTime: new Date(`${yesterdayStr} 18:00:00`),
        clockDate: yesterdayStr,
        status: WorkSessionType.NORMAL,
        total: 9 * 60,
        isValid: true
    });
    // 今日尚未有 WorkSession

    // 市场部员工：昨天缺卡（无打卡记录），交由自动补录生成 ABSENT

    console.log("✅ Seeding completed.");
}
