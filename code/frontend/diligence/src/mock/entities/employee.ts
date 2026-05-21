/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file employee.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/18 11:01
 * @desc 员工实体类
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
// @ts-nocheck
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { RoleType, StatusType } from "@/types/common";
import { AttendanceGroup } from './attendanceGroup';
import { Department } from './department';


@Entity('employee')
export class Employee {

    @PrimaryGeneratedColumn()
    employeeId: number;

    @Column({ type: 'varchar', unique: true, length: 32 })
    empNo: string;

    @Column({ type: 'varchar', length: 128 })
    passwordHash: string;

    @Column({ type: 'varchar', length: 32 })
    name: string;

    @Column({ type: 'tinyint', default: 1 })
    gender: number; // 0女1男

    @Column({ type: 'varchar', length: 11, nullable: true })
    phone: string;

    @Column({ type: 'varchar', length: 64, nullable: true })
    email: string;

    @ManyToOne(() => Department, { lazy: true })
    @JoinColumn({ name: 'dept_id' })
    department: Department;

    @Column({ type: 'int', nullable: true, name: 'dept_id' })
    deptId: number;

    deptName: string;

    @Column({ type: 'tinyint', default: RoleType.EMPLOYEE })
    role: RoleType;

    @ManyToOne(() => AttendanceGroup, { lazy: true })
    @JoinColumn({ name: 'group_id' })
    attendanceGroup: AttendanceGroup;

    @Column({ type: 'tinyint', default: StatusType.ENABLED })
    status: StatusType;

    @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
    createTime: Date;

    @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
    updateTime: Date;

}
