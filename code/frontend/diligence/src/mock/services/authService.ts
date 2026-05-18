/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file authService.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/18 11:21
 * @desc
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../dataSource';
import { Employee } from '../entities/employee';

export class AuthService {
    private employeeRepo = AppDataSource.getRepository(Employee);

    async login(empNo: string, passwordHash: string) {
        const employee = await this.employeeRepo.findOne({ where: { empNo } });
        if (!employee) throw { code: 401, message: '工号或密码错误' };
        if (employee.status !== 1) throw { code: 403, message: '账号已被禁用' };

        const isValid = await bcrypt.compare(passwordHash, employee.passwordHash);
        if (!isValid) throw { code: 401, message: '工号或密码错误' };

        const token = jwt.sign(
            { employeeId: employee.employeeId, empNo: employee.empNo },
            process.env.JWT_SECRET!,
            { expiresIn: '24h' }
        );

        return { token, userInfo: { ...employee } };
    }
}
