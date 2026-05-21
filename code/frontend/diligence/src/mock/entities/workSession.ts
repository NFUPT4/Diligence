/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file workSession.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/19 13:35
 * @desc
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
// @ts-nocheck
import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { WorkSessionType } from "@/types/common";


@Entity()
export class WorkSession {

    @PrimaryGeneratedColumn()
    sessionId: number;

    @Column({ type: "int", nullable: false })
    employeeId: number;

    @Column({ type: "int", nullable: false })
    ruleId: number;

    @Column({ type: "datetime", nullable: false })
    startTime: Date;

    @Column({ type: "datetime" })
    endTime: Date;

    @Column({ type: "date" })
    clockDate: string;

    @Column({ type: "tinyint", default: 0 })
    status: WorkSessionType;

    @Column({ type: "float", default: 0 })
    total: number;

    @Column({
        type: "tinyint",
        default: 1,
        transformer: {
            to: (value: number) => (value ? 1 : 0),
            from: (value: 0 | 1) => value === 1
        }
    })
    isValid: boolean;

}
