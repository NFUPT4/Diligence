/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file attendanceRule.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/18 13:44
 * @desc 打卡规则实体类
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
// @ts-nocheck
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { RuleType } from "@/types/common";


@Entity('attendance_rule')
export class AttendanceRule {

    @PrimaryGeneratedColumn()
    ruleId: number;

    @Column({ type: 'varchar', length: 64 })
    ruleName: string;

    @Column({ type: 'tinyint', default: RuleType.FIXED })
    ruleType: RuleType;

    // 迟到阈值（分钟），默认30分钟
    @Column({ type: 'int', default: 30 })
    lateMinutes: number;

    // 早退阈值（分钟），默认30分钟
    @Column({ type: 'int', default: 30 })
    earlyMinutes: number;

}
