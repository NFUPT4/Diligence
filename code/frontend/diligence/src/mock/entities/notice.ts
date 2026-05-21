/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file notice.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/18 13:44
 * @desc 通知实体类
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
// @ts-nocheck
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('notice')
export class Notice {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 255 })
    title: string;

    @Column('text')
    content: string;

    @Column({ type: 'date' })
    publishTime: string;

    @Column({ type: 'tinyint', default: 1 })
    status: number;

}
