/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file employee.service.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/18 18:46
 * @desc 员工服务层
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
import { employeeRepo } from "@/mock/dataSource";
import type { AccountInfo } from "@/types/api";
import type { Nullable } from "@/types/common";


export default class EmployeeService {

    async getEmployeeInfo(employeeId: number): Promise<Nullable<AccountInfo>> {
        const employee = await employeeRepo.findOne({
            where: { employeeId },
            relations: ["department"]
        });

        if (!employee) return null;

        const { passwordHash, ...info } = employee;

        info.deptName = employee.department.deptName;

        return info;
    }

}
