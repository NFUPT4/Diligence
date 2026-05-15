<!--
  - Copyright (c) 2026 NFUPT4. All rights reserved.
  - This source code is licensed under the CC BY-NC-SA
  - (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
  - This software is protected by copyright law. Reproduction, distribution, or use for commercial
  - purposes is prohibited without the organization's permission. If you have any questions or require
  - permission, please contact NFUPT4 https://gitee.com/nfupt4.
  -->

<template>
    <dg-panel>
        <template #title>
            <h3><i class="fas fa-history"></i> {{ $t(LOCAL("recent-records")) }}</h3>
        </template>

        <template #badge>
            <el-button
                type="text"
                @click="fetchApplications">
                <i class="fas fa-sync-alt" />
            </el-button>
        </template>

        <div class="dac-records">
            <div
                v-if="applications.length === 0"
                class="dac-records-empty">
                {{ $t(LOCAL("no-records")) }}
            </div>
        </div>

        <div
            v-for="item in applications"
            :key="item.appId"
            class="dac-record-item">
            <div class="dac-record-info">
                <p class="dac-record-title">
                    {{ getAppTypeName(item.appType) }}
                    <span v-if="item.appType === ApplicationType.LEAVE && item.leaveType">
                        · {{ getLeaveTypeName(item.leaveType) }}
                    </span>
                    <span v-else-if="item.appType === ApplicationType.OVERTIME && item.compensation">
                        · {{ getCompensationName(item.compensation) }}
                    </span>
                </p>
                <small class="dac-record-time">
                    {{ formatTimeRange(item.startTime, item.endTime) }}
                </small>
                <small class="dac-record-create">
                    {{ $t(LOCAL("submitted-at")) }} {{ formatDate(item.createTime) }}
                </small>
            </div>
            <div class="dac-record-actions">
                <el-tag
                    :type="getStatusType(item.status)"
                    size="small">
                    {{ getStatusName(item.status) }}
                </el-tag>
                <el-button
                    v-if="item.status === ApplicationStatus.PENDING"
                    type="danger"
                    link
                    size="small"
                    @click="handleCancel(item.appId)">
                    {{ $t(LOCAL("cancel")) }}
                </el-button>
            </div>
        </div>

        <div
            v-if="applications.length > 0"
            class="dac-view-all">
            <el-button
                type="text"
                @click="viewAll">
                {{ $t(LOCAL("view-all")) }} <i class="fas fa-arrow-right" />
            </el-button>
        </div>
    </dg-panel>
</template>

<script lang="ts" setup>
    /**
     * @file DacRight.vue
     * @author edocsitahw
     * @version 1.1
     * @date 2026/05/07 23:04
     * @desc 考勤页面右半部分
     * @copyright CC BY-NC-SA
     * @todo
     * 1. 完善查看全部逻辑
     * 2. 实现相关mock逻辑
     * */
    import { ApplicationType, LeaveType, CompensationType, ApplicationStatus } from "@/types/common";
    import { ElMessage, ElMessageBox } from "element-plus";
    import DgPanel from "@/components/DgPanel.vue";
    import { applicationApi } from "@/api";
    import useAppCreate from "./common";

    /* state */
    const { t, LOCAL, fetchApplications, applications } = useAppCreate();

    /* methods */

    // 取消申请
    const handleCancel = async (appId: number) => {
        try {
            await ElMessageBox.confirm(t(LOCAL("cancel-confirm", "script")), t(LOCAL("cancel-title", "script")), {
                type: "warning"
            });

            await applicationApi.cancelApplication(appId);

            ElMessage.success(t(LOCAL("cancel-success", "script")));

            await fetchApplications();

        } catch (error: any) {
            if (error !== "cancel")
                ElMessage.error(error.message || t(LOCAL("cancel-failed", "script")));

        }
    };

    // 查看全部
    const viewAll = () => {
        ElMessage.info(t(LOCAL("coming-soon", "script")));
    };

    // 获取申请类型名称
    const getAppTypeName = (type: ApplicationType) => {
        const map: Record<ApplicationType, string> = {
            [ApplicationType.LEAVE]: t(LOCAL("type-leave")),
            [ApplicationType.OVERTIME]: t(LOCAL("type-overtime")),
            [ApplicationType.FIELD_WORK]: t(LOCAL("type-fieldwork")),
            [ApplicationType.MAKEUP]: t(LOCAL("type-makeup"))
        };
        return map[type] || "";
    };

    // 获取请假类型名称
    const getLeaveTypeName = (type: LeaveType) => {
        const map: Record<LeaveType, string> = {
            [LeaveType.ANNUAL]: t(LOCAL("leave-annual")),
            [LeaveType.SICK]: t(LOCAL("leave-sick")),
            [LeaveType.PERSONAL]: t(LOCAL("leave-personal"))
        };
        return map[type] || "";
    };

    // 获取补贴类型名称
    const getCompensationName = (type: CompensationType) => {
        const map: Record<CompensationType, string> = {
            [CompensationType.MONEY]: t(LOCAL("compensation-money")),
            [CompensationType.TIME_OFF]: t(LOCAL("compensation-time"))
        };
        return map[type] || "";
    };

    // 获取状态名称
    const getStatusName = (status: ApplicationStatus) => {
        const map: Record<ApplicationStatus, string> = {
            [ApplicationStatus.PENDING]: t(LOCAL("status-pending")),
            [ApplicationStatus.APPROVED]: t(LOCAL("status-approved")),
            [ApplicationStatus.REJECTED]: t(LOCAL("status-rejected")),
            [ApplicationStatus.CANCELLED]: t(LOCAL("status-cancelled"))
        };
        return map[status] || "";
    };

    // 获取状态类型
    const getStatusType = (status: ApplicationStatus) => {
        const map: Record<ApplicationStatus, string> = {
            [ApplicationStatus.PENDING]: "warning",
            [ApplicationStatus.APPROVED]: "success",
            [ApplicationStatus.REJECTED]: "danger",
            [ApplicationStatus.CANCELLED]: "info"
        };
        return map[status] || "info";
    };

    // 格式化时间范围
    const formatTimeRange = (start: string, end: string) => {
        const startDate = new Date(start);
        const endDate = new Date(end);
        const format = (date: Date) =>
            `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`;
        return `${format(startDate)} - ${format(endDate)}`;
    };

    // 格式化日期
    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, "0")}-${d.getDate().toString().padStart(2, "0")}`;
    };
</script>

<style lang="sass" scoped>

    @use "@/style/global" as *

    .dac
        &-records
            max-height: 500px
            overflow-y: auto
            padding-right: 4px

            &-empty
                text-align: center
                color: #5b6e8c
                padding: 40px 0
</style>
