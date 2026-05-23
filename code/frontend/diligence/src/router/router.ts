/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

import { createRouter, createWebHistory } from "vue-router";
import DgAuth from "@/views/authentication/DgAuth.vue";
import { useAuthStore } from "@/stores/auth.store";
import { useUserStore } from "@/stores/user.store";
import {RoleType} from "@/types/common";
import { userApi } from "@/api";


const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: "/",
            name: "home",
            component: () => import(/* webpackPrefetch: true */ "@/views/home/DgHome.vue"),
            meta: { requiresAuth: true }
        },
        {
            path: "/auth",
            name: "auth",
            component: DgAuth,
            meta: { requiresAuth: false }
        },
        {
            path: "/my-attendance",
            name: "my-attendance",
            component: () => import(/* webpackPrefetch: true */ "@/views/myAttendance/DgMyAttendance.vue"),
            meta: { requiresAuth: true }
        },
        {
            path: "/application-create",
            name: "application-create",
            component: () => import("@/views/application/DgApplicationCreate.vue"),
            meta: { requiresAuth: true, roles: [RoleType.ADMIN, RoleType.LEADER, RoleType.EMPLOYEE] }
        },
        {
            path: "/employee-management",
            name: "employee-management",
            component: () => import(/* webpackPrefetch: true */ "@/views/employeeManagment/DgEmployeeManagment.vue"),
            meta: { requiresAuth: true, roles: [RoleType.ADMIN, RoleType.HR] }
        },
        {
            path: "/application-approve",
            name: "application-approve",
            component: () => import("@/views/application/DgApprovalPage.vue"),
            meta: { requiresAuth: true, roles: [RoleType.ADMIN, RoleType.LEADER] }
        },
        {
            path: "/rule-config",
            name: "rule-config",
            component: () => import(/* webpackPrefetch: true */ "@/views/clockRuleConfig/DgClockRuleConfig.vue"),
            meta: { requiresAuth: true, roles: [RoleType.ADMIN, RoleType.LEADER] }
        },
        {
            path: "/organization",
            name: "organization",
            component: () => import("@/views/organization/DgOrganization.vue"),
            meta: { requiresAuth: true, roles: [RoleType.ADMIN] }
        },
        {
            path: "/data-view",
            name: "data-view",
            component: () => import("@/views/dataView/DgDepartmentAttendance.vue"),
            meta: { requiresAuth: true, roles: [RoleType.ADMIN, RoleType.LEADER, RoleType.HR] }
        }
    ]
});

router.beforeEach(async (to, from) => {
    const authStore = useAuthStore();
    const userStore = useUserStore();

    // 需要认证的路由
    if (to.meta.requiresAuth) {
        // 已登录
        if (authStore.authenticated) {
            if (!userStore.userInfo)
                return await userApi
                    .fetchUserInfo()
                    .then(resp => {
                        userStore.userInfo = resp;

                        if (!to.meta.roles)
                            return true;

                        if (to.meta.roles.includes(userStore.userInfo.role))
                            return true;

                        return "/auth";
                    })
                    .catch(err => {
                        console.error(err);

                        return "/auth";
                    });

            return true;
        } else return "/auth";
    }

    // 游客访问路由
    else return true;
});

export default router;
