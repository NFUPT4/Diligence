/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file ruleSlot.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/18 22:18
 * @desc
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
// @ts-nocheck
import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
import { StatusType } from "@/types/common";


@Entity()
export class RuleSlot {

    @PrimaryGeneratedColumn()
    slotId: number;

    @Column({ type: 'int' })
    ruleId: number;

    @Column({ type: 'int' })
    locationId: number;

    @Column({ type: 'varchar' })
    slotName: string;

    @Column({ type: 'tinyint' })
    state: StatusType;

    @Column({ type: 'varchar', length: 8 })
    startTime: string;

    @Column({ type: 'varchar', length: 8 })
    endTime: string;

}
