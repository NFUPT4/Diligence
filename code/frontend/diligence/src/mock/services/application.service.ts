/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file application.service.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/18 19:06
 * @desc
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
import { applicationRepo, employeeRepo } from "@/mock/dataSource";
import { ApplicationStatus, RoleType } from "@/types/common";
import type { PendingApprovalItem } from "@/types/api";


export default class ApplicationService {
    async getPendingApprovalList(employeeId: number, page: number, size: number) {
        const currentUser = await employeeRepo.findOne({ where: { employeeId }, relations: ["department"] });

        if (!currentUser) return this.emptyPaginatedResult(page, size);

        let whereCondition: any = { status: ApplicationStatus.PENDING };

        if (currentUser.role === RoleType.ADMIN) {
            // 管理员查看所有
        }

        else if (currentUser.role === RoleType.HR || currentUser.role === RoleType.LEADER)
            whereCondition = {
                status: ApplicationStatus.PENDING,
                employee: {
                    department: { deptId: currentUser.deptId }
                }
            };

        else
            return this.emptyPaginatedResult(page, size);


        const [list, total] = await applicationRepo.findAndCount({
            where: whereCondition,
            relations: ["employee", "employee.department"],
            order: { createTime: "DESC" },
            skip: (page - 1) * size,
            take: size
        });

        const resultList = list.map(app => ({
            appId: app.appId,
            applicantName: app.employee?.name || "未知",
            appType: app.appType,
            createTime: app.createTime.toISOString()
        }));

        return {
            list: resultList,
            total,
            page,
            pageSize: size,
            totalPages: Math.ceil(total / size)
        };
    }

    private emptyPaginatedResult(page: number, size: number) {
        return { list: [], total: 0, page, pageSize: size, totalPages: 0 };
    }
}
