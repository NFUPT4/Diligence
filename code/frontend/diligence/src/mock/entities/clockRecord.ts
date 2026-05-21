/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file clockRecord.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/18 11:20
 * @desc 打卡记录实体类
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
// @ts-nocheck
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { ClockStateType } from "@/types/common";


@Entity('clock_record')
export class ClockRecord {

    @PrimaryGeneratedColumn()
    recordId: number;

    @Column({ type: 'int' })
    employeeId: number;

    @Column({ type: 'date' })
    clockDate: string;

    @Column({ type: 'datetime' })
    clockTime: Date;

    @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
    longitude: number;

    @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
    latitude: number;

    @Column({ type: 'varchar', length: 255, nullable: true })
    location: string;

    @Column({ type: 'tinyint', default: 1, transformer: {
            to: (value: number) => value ? 1 : 0,
            from: (value: 0 | 1) => value === 1,
        } })
    isValid: boolean;

    @Column({ type: 'tinyint', default: 0 })
    status: ClockStateType;

}
