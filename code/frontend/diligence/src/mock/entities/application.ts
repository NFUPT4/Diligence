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
 * @desc 申请实体类
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
// @ts-nocheck
import { ApplicationStatus, ApplicationType, CompensationType, LeaveType, MakeupPeriod } from "@/types/common";
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Employee } from "@/mock/entities/employee";


interface LeaveApplicationDetail {
    leaveType: LeaveType;
}

interface CompensationApplicationDetail {
    compensation: CompensationType;
}

interface FieldworkApplicationDetail {
    fieldworkLocation: string;
}

interface MakeupApplicationDetail {
    makeupDate: string;
    makeupPeriod: MakeupPeriod;
}

export type ApplicationDetail = LeaveApplicationDetail | CompensationApplicationDetail | FieldworkApplicationDetail | MakeupApplicationDetail;


@Entity("application")
export class Application {
    // 自增主键
    @PrimaryGeneratedColumn()
    appId: number;

    // 关联员工Id
    @Column({ type: "int" })
    employeeId: number;

    @ManyToOne(() => Employee)
    @JoinColumn({ name: "employeeId" })
    employee: Employee;

    // 申请类型
    @Column({ type: "tinyint" }) // ApplicationType
    appType: ApplicationType;

    @Column({ type: "datetime" })
    startTime: string;

    @Column({ type: "datetime" })
    endTime: string;

    @Column({
        type: "tinyint",
        default: 0,
        transformer: {
            to: (value: boolean) => (value ? 1 : 0),
            from: (value: 0 | 1) => value === 1
        }
    })
    expired: boolean;

    @Column("text")
    reason: string;

    @Column({ type: "varchar", nullable: true })
    attachmentUrl: string;

    @Column({ type: "tinyint", default: 0 }) // ApplicationStatus
    status: ApplicationStatus;

    @Column({ type: "datetime", default: () => "CURRENT_TIMESTAMP" })
    createTime: Date;

    @Column({ type: "json", nullable: true })
    details: ApplicationDetail;

    @Column({ type: "text", nullable: true })
    rejectReason: string | null;
}
