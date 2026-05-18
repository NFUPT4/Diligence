/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file application.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/18 11:20
 * @desc
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';


@Entity('application')
export class Application {
    @PrimaryGeneratedColumn()
    appId: number;

    @Column()
    employeeId: number;

    @Column({ type: 'tinyint' }) // ApplicationType
    appType: number;

    @Column({ type: 'tinyint', nullable: true }) // LeaveType
    leaveType: number;

    @Column({ type: 'tinyint', nullable: true }) // CompensationType
    compensation: number;

    @Column({ nullable: true })
    fieldworkLocation: string;

    @Column({ type: 'date', nullable: true })
    makeupDate: string;

    @Column({ type: 'tinyint', nullable: true }) // MakeupPeriod
    makeupPeriod: number;

    @Column({ type: 'datetime' })
    startTime: Date;

    @Column({ type: 'datetime' })
    endTime: Date;

    @Column('text')
    reason: string;

    @Column({ nullable: true })
    attachmentUrl: string;

    @Column({ type: 'tinyint', default: 0 }) // ApplicationStatus
    status: number;

    @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
    createTime: Date;
}
