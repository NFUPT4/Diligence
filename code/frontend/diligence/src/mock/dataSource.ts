/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file dataSource.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/18 11:24
 * @desc
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
import "reflect-metadata";

import { Employee } from "@/mock/entities";
import { DataSource } from "typeorm";
import {
    AttendanceGroup,
    AttendanceRule,
    Application,
    ClockRecord,
    WorkSession,
    Department,
    RuleTotal,
    Location,
    RuleSlot,
    Position,
    Notice
} from "@/mock/entities";


export const AppDataSource = new DataSource({
    type: "sqlite",
    database: "diligence.db",
    synchronize: true,
    logging: false,
    dropSchema: true,
    entities: [
        Application,
        AttendanceGroup,
        AttendanceRule,
        ClockRecord,
        Department,
        Employee,
        Location,
        Notice,
        RuleSlot,
        RuleTotal,
        WorkSession,
        Position
    ]
});

await AppDataSource.initialize();

export const applicationRepo = AppDataSource.getRepository(Application);
export const attendanceGroupRepo = AppDataSource.getRepository(AttendanceGroup);
export const attendanceRuleRepo = AppDataSource.getRepository(AttendanceRule);
export const clockRecordRepo = AppDataSource.getRepository(ClockRecord);
export const departmentRepo = AppDataSource.getRepository(Department);
export const employeeRepo = AppDataSource.getRepository(Employee);
export const locationRepo = AppDataSource.getRepository(Location);
export const noticeRepo = AppDataSource.getRepository(Notice);
export const ruleSlotsRepo = AppDataSource.getRepository(RuleSlot);
export const ruleTotalRepo = AppDataSource.getRepository(RuleTotal);
export const workSessionRepo = AppDataSource.getRepository(WorkSession);
export const positionRepo = AppDataSource.getRepository(Position);


import { seedDatabase } from "@/mock/seed";


await seedDatabase();
