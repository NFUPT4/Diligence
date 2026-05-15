<!--
  - Copyright (c) 2026 NFUPT4. All rights reserved.
  - This source code is licensed under the CC BY-NC-SA License.
  -->

<template>
    <dg-page-frame :title="'审批管理'">
        <template #breadcrumb>
            <el-breadcrumb-item>审批管理</el-breadcrumb-item>
        </template>

        <!-- 统计卡片 -->
        <div class="dap-stats">
            <dg-card>
                <template #title>
                    <span class="dap-stats-title"><i class="fas fa-clock" /> 待处理</span>
                </template>
                <div class="dap-stats-num">{{ list.length }}</div>
            </dg-card>
        </div>

        <!-- 申请列表 -->
        <dg-card style="margin-top: 20px">
            <template #title>
                <span class="dap-list-title"><i class="fas fa-list" /> 待审批申请</span>
            </template>

            <div v-loading="loading">
                <el-empty
                    v-if="!loading && list.length === 0"
                    description="暂无待审批申请" />

                <div
                    v-else
                    class="dap-list">
                    <div
                        v-for="item in list"
                        :key="item.appId"
                        class="dap-list-item"
                        @click="openDetail(item)">
                        <div class="dap-list-item-left">
                            <div class="dap-list-item-avatar">
                                {{ item.applicantName?.charAt(0) }}
                            </div>
                            <div class="dap-list-item-info">
                                <div class="dap-list-item-name">{{ item.applicantName }}</div>
                                <div class="dap-list-item-meta">
                                    <el-tag
                                        size="small"
                                        :type="tagType(item.appType)">
                                        {{ typeLabel(item.appType) }}
                                    </el-tag>
                                    <span>{{ item.createTime }}</span>
                                </div>
                            </div>
                        </div>
                        <div
                            class="dap-list-item-actions"
                            @click.stop>
                            <el-button
                                type="success"
                                size="small"
                                round
                                @click="handleApprove(item)">
                                <i class="fas fa-check" /> 通过
                            </el-button>
                            <el-button
                                type="danger"
                                size="small"
                                round
                                @click="handleReject(item)">
                                <i class="fas fa-times" /> 驳回
                            </el-button>
                        </div>
                    </div>
                </div>
            </div>
        </dg-card>

        <!-- 详情弹窗 -->
        <el-dialog
            v-model="detailVisible"
            title="申请详情"
            width="550px"
            destroy-on-close>
            <el-descriptions
                v-if="currentApp"
                :column="2"
                border>
                <el-descriptions-item label="申请人">{{ currentApp.applicantName }}</el-descriptions-item>
                <el-descriptions-item label="类型">
                    <el-tag
                        size="small"
                        :type="tagType(currentApp.appType)">
                        {{ typeLabel(currentApp.appType) }}
                    </el-tag>
                </el-descriptions-item>
                <el-descriptions-item
                    label="提交时间"
                    :span="2"
                    >{{ currentApp.createTime }}</el-descriptions-item
                >
                <el-descriptions-item label="状态">
                    <span style="color: var(--primary-color)">待审批</span>
                </el-descriptions-item>
            </el-descriptions>
            <template #footer>
                <el-button
                    round
                    @click="detailVisible = false"
                    >关闭</el-button
                >
                <el-button
                    type="success"
                    round
                    @click="handleApprove(currentApp!)">
                    <i class="fas fa-check" /> 通过
                </el-button>
                <el-button
                    type="danger"
                    round
                    @click="handleReject(currentApp!)">
                    <i class="fas fa-times" /> 驳回
                </el-button>
            </template>
        </el-dialog>

        <!-- 驳回弹窗 -->
        <el-dialog
            v-model="rejectVisible"
            title="驳回理由"
            width="450px"
            destroy-on-close>
            <el-form
                :model="rejectForm"
                :rules="rules"
                ref="formRef">
                <el-form-item prop="reason">
                    <el-input
                        v-model="rejectForm.reason"
                        type="textarea"
                        :rows="4"
                        placeholder="请输入驳回理由（必填）" />
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button
                    round
                    @click="rejectVisible = false"
                    >取消</el-button
                >
                <el-button
                    type="danger"
                    round
                    :loading="submitting"
                    @click="confirmReject">
                    确认驳回
                </el-button>
            </template>
        </el-dialog>
    </dg-page-frame>
</template>

<script lang="ts" setup>
    import { ref, onMounted } from "vue";
    import { useRoute } from "vue-router";
    import { ElMessage } from "element-plus";
    import type { PendingApprovalItem } from "@/types/common";
    import { applicationApi } from "@/api";
    import useUserStore from "@/stores/user.store";
    import router from "@/router/router";
    import DgPageFrame from "@/components/DgPageFrame.vue";
    import DgCard from "@/components/DgCard.vue";

    const userStore = useUserStore();
    const route = useRoute();

    if (userStore.userInfo?.role !== 1) {
        router.replace("/");
        ElMessage.warning("仅管理员可访问");
    }

    const loading = ref(false);
    const submitting = ref(false);
    const list = ref<PendingApprovalItem[]>([]);
    const detailVisible = ref(false);
    const rejectVisible = ref(false);
    const currentApp = ref<PendingApprovalItem | null>(null);
    const rejectForm = ref({ reason: "" });
    const formRef = ref();
    const rules = { reason: [{ required: true, message: "驳回理由必填", trigger: "blur" }] };

    const typeLabel = (t: number) => ["请假", "加班", "外勤", "补卡"][t] || "未知";
    const tagType = (t: number) => ["", "warning", "success", "info"][t] || "";

    async function fetchList() {
        loading.value = true;
        try {
            const res = await applicationApi.getPendingApprovalList();
            list.value = res.list || [];
        } finally {
            loading.value = false;
        }
    }

    function openDetail(row: PendingApprovalItem) {
        currentApp.value = row;
        detailVisible.value = true;
    }

    function handleApprove(row: PendingApprovalItem) {
        applicationApi
            .approve(row.appId, { approved: true })
            .then(() => {
                ElMessage.success("已通过");
                detailVisible.value = false;
                fetchList();
            })
            .catch((e: any) => {
                ElMessage.error(e.message || "操作失败");
                fetchList(); // ✅ 失败也刷新，清除已处理的条目
            });
    }

    function handleReject(row: PendingApprovalItem) {
        currentApp.value = row;
        detailVisible.value = false;
        rejectVisible.value = true;
        rejectForm.value.reason = "";
    }

    async function confirmReject() {
        const valid = await formRef.value?.validate().catch(() => false);
        if (!valid || !currentApp.value) return;
        submitting.value = true;
        applicationApi
            .approve(currentApp.value.appId, { approved: false, reason: rejectForm.value.reason })
            .then(() => {
                ElMessage.success("已驳回");
                rejectVisible.value = false;
                fetchList();
            })
            .finally(() => {
                submitting.value = false;
            });
    }

    onMounted(async () => {
        await fetchList();
        const appId = route.query.appId;
        if (appId) {
            const item = list.value.find(i => i.appId === Number(appId));
            if (item) openDetail(item);
        }
    });
</script>

<style lang="sass" scoped>
    @use "@/style/global" as *

    .dap-stats
        display: flex
        gap: 20px
        &-title
            font-weight: 600
            font-size: 1rem
            i
                color: var(--primary-color)
                margin-right: 8px
        &-num
            font-size: 2rem
            font-weight: 700
            color: var(--primary-color)
            text-align: center
            padding: 12px 0

    .dap-list
        &-title i
            color: var(--primary-color)
            margin-right: 8px

        &-item
            display: flex
            justify-content: space-between
            align-items: center
            padding: 16px
            background: #fff
            border-radius: 12px
            border: 1px solid #f0f2f5
            cursor: pointer
            transition: all 0.2s
            &:not(:last-child)
                margin-bottom: 12px
            &:hover
                background: #f8fafc
                border-color: var(--primary-lighter)

        &-item-left
            display: flex
            align-items: center
            gap: 14px

        &-item-avatar
            width: 40px
            height: 40px
            border-radius: 50%
            background: var(--primary-lighter)
            color: var(--primary-color)
            display: flex
            align-items: center
            justify-content: center
            font-weight: 600
            font-size: 1rem

        &-item-name
            font-weight: 600
            font-size: 0.95rem
            margin-bottom: 4px

        &-item-meta
            display: flex
            align-items: center
            gap: 10px
            font-size: 0.75rem
            color: var(--text-muted)

        &-item-actions
            display: flex
            gap: 8px
</style>
