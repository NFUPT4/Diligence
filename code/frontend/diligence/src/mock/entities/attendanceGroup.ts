/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file attendanceGroup.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/18 13:44
 * @desc 考勤组实体类
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
// @ts-nocheck
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, ManyToMany, JoinTable } from 'typeorm';
import { AttendanceRule } from './attendanceRule';
import { Department } from './department';
import { Location } from './location';


@Entity('attendance_group')
export class AttendanceGroup {

    @PrimaryGeneratedColumn()
    groupId: number;

    @Column({ type: 'varchar', length: 64, unique: true })
    groupName: string;

    @ManyToOne(() => AttendanceRule)
    @JoinColumn({ name: 'rule_id' })
    rule: AttendanceRule;

    @ManyToOne(() => Department)
    @JoinColumn({ name: 'dept_id' })
    department: Department;

    @Column({ type: 'tinyint', default: 1 })
    status: number;

    @ManyToMany(() => Location)
    @JoinTable({
        name: 'group_loc',
        joinColumn: { name: 'group_id', referencedColumnName: 'groupId' },
        inverseJoinColumn: { name: 'loc_id', referencedColumnName: 'locId' }
    })
    locations: Location[];

}
