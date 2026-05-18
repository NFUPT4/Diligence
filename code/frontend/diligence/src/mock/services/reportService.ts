/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file reportService.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/18 11:26
 * @desc
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
// services/ReportService.ts
import { AppDataSource } from '../dataSource';
import { ClockRecord } from '../entities/clockRecord';
import { Between } from "typeorm";


export class ReportService {
    // 真实计算模式：从数据库读取打卡记录
    async getMonthlyAttendanceReal(employeeId: number, startDate: Date, endDate: Date) {
        const records = await AppDataSource.getRepository(ClockRecord).find({
            where: { employeeId, clockDate: Between(startDate, endDate) },
            order: { clockDate: 'ASC' }
        });
        // 按日期聚合、计算状态等...
        return { datas: /* 处理后的数据 */ };
    }

    // 模拟模式：直接复用 api.ts 的生成逻辑（但数据不存入数据库，仅用于响应）
    async getMonthlyAttendanceMock(employeeId: number, startDate: Date, endDate: Date) {
        // 调用原来 api.ts 中 initMonthlyData、generateDayStatus 等方法生成临时数据
        // 注意：这些生成的数据只用于本次响应，不会入库
        const mockData = this.generateMockMonthlyData(startDate, endDate);
        return { datas: mockData };
    }
}
