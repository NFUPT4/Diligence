/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file dataSource.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/18 11:24
 * @desc
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
// data-source.ts
import 'reflect-metadata';

import { DataSource } from 'typeorm';
import { Employee } from './entities/employee';
import { Application } from './entities/application';
import { ClockRecord } from './entities/clockRecord';
import { Location } from './entities/location';


export const AppDataSource = new DataSource({
    type: 'sqlite',               // 或 'mysql', 'postgres'
    database: 'diligence.db',    // SQLite 文件路径
    synchronize: true,            // 开发环境自动建表，生产环境请设为 false
    logging: true,
    entities: [Employee, Application, ClockRecord, Location],
});
