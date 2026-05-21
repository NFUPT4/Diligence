/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file location.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/18 11:19
 * @desc 位置实体类
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
// @ts-nocheck
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';


@Entity('location')
export class Location {

    @PrimaryGeneratedColumn()
    locId: number;

    @Column({ type: 'varchar', length: 128 })
    locName: string;

    @Column({ type: 'varchar', length: 255 })
    address: string;

    @Column({ type: 'decimal', precision: 10, scale: 7 })
    longitude: number;

    @Column({ type: 'decimal', precision: 10, scale: 7 })
    latitude: number;

    @Column({ type: 'int', default: 100 })
    radius: number;

    @Column({ type: 'tinyint', default: 1 })
    status: number;

}
