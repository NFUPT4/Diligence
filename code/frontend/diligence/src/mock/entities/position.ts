/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file position.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/21 20:41
 * @desc
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
// @ts-nocheck
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('position')
export class Position {

    @PrimaryGeneratedColumn()
    positionId: number;

    @Column({ type: 'varchar', length: 64 })
    name: string;

    @Column({ type: 'int' })
    deptId: number;

    @Column({ type: 'tinyint', default: 1 })
    status: number; // 1启用 0禁用

    @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
    createTime: Date;

}
