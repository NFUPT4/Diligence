/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file department.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/18 13:47
 * @desc 部门实体类
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
// @ts-nocheck
import {
    PrimaryGeneratedColumn,
    CreateDateColumn,
    UpdateDateColumn,
    JoinColumn,
    ManyToOne,
    Entity,
    Column
} from "typeorm";

@Entity("department")
export class Department {

    @PrimaryGeneratedColumn({ name: "dept_id" })
    deptId: number;

    @Column({ type: "varchar", name: "dept_name", length: 64 })
    deptName: string;

    @ManyToOne(() => Department, { lazy: true })
    @JoinColumn({ name: "parent_id" })
    parent: Department | null;

    @Column({ type: "int", name: "parent_id", nullable: true }) // ← 显式添加外键列
    parentId: number | null;

    @Column({ type: "int", name: "dept_leader_id", nullable: true })
    deptLeaderId: number | null;

    @Column({ name: "status", type: "tinyint", default: 1 })
    status: number;

    @CreateDateColumn({ name: "create_time" })
    createTime: Date;

    @UpdateDateColumn({ name: "update_time" })
    updateTime: Date;

}
