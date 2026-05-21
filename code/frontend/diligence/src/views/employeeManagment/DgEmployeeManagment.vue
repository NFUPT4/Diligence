<!--
  - Copyright (c) 2026 NFUPT4. All rights reserved.
  - This source code is licensed under the CC BY-NC-SA
  - (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
  - This software is protected by copyright law. Reproduction, distribution, or use for commercial
  - purposes is prohibited without the organization's permission. If you have any questions or require
  - permission, please contact NFUPT4 https://gitee.com/nfupt4.
  -->

<template>
    <dg-page-frame
        class="dg-employee-managment dem"
        :title="$t(LOCAL('title'))">
        <template #breadcrumb>
            <el-breadcrumb-item>
                {{ $t("common.link.employee-management") }}
            </el-breadcrumb-item>
        </template>

        <main class="dem-main">
            <!-- 工具栏 -->
            <div class="dem-main-toolbar">
                <dg-search
                    class="dem-main-toolbar-search"
                    v-model="searchInput"
                    :fetch-suggestions="fetchSearchSuggestions"
                    @select="handleSearchSelect"
                    clearable>
                    <template #default="{ item }">
                        <span>{{ item }}</span>
                    </template>
                </dg-search>

                <el-button
                    round
                    type="primary"
                    @click="handleAddEmployee">
                    {{ $t(LOCAL("add-employee")) }}
                </el-button>
            </div>

            <!-- 员工列表 -->
            <dg-panel>
                <template #title>
                    <h1 class="dem-title"><i class="fas fa-users" />{{ $t(LOCAL("emplist")) }}</h1>
                </template>

                <template #badge>
                    <i18n-t :keypath="LOCAL('employees-count')">
                        <template #count>
                            {{ employeeResult?.list.length || 0 }}
                        </template>
                    </i18n-t>
                </template>

                <div class="dem-main-emplist">
                    <el-table
                        :data="employeeResult?.list"
                        :header-cell-style="{ textAlign: 'center' }"
                        stripe>
                        <el-table-column
                            fixed
                            type="selection" />

                        <el-table-column
                            v-for="key in TABLE_KEYS"
                            :prop="key"
                            :label="$t(LOCAL(`table-keys.${key}`))" />

                        <el-table-column
                            fixed="right"
                            align="center"
                            :label="$t(LOCAL('table-keys.operation'))">
                            <template #default="{ row }">
                                <el-button
                                    plain
                                    circle
                                    @click="handleEdit(row)">
                                    <i class="fas fa-edit" />
                                </el-button>

                                <el-button
                                    plain
                                    circle
                                    @click="handleResetPassword(row)">
                                    <i class="fas fa-key" />
                                </el-button>

                                <el-button
                                    plain
                                    circle
                                    @click="handleDisable(row)">
                                    <i
                                        class="fas fa-ban"
                                        v-if="row.status === StatusType.ENABLED" />

                                    <i
                                        class="fas fa-check-circle"
                                        v-else />
                                </el-button>
                            </template>
                        </el-table-column>
                    </el-table>
                    <div class="dem-main-pagination">
                        <el-pagination
                            v-model:current-page="currentPage"
                            v-model:page-size="pageSize"
                            :page-sizes="[5, 10, 20, 50]"
                            :total="employeeResult?.total || 0"
                            layout="total, sizes, prev, pager, next, jumper"
                            @size-change="refreshList"
                            @current-change="refreshList" />
                    </div>
                </div>
            </dg-panel>
        </main>

        <el-dialog
            class="dem-edit"
            v-model="dialogFormVisible"
            :before-close="handleDialogFormVisible"
            :title="$t(LOCAL('edit-employee'))">
            <el-form
                class="dem-edit-form"
                label-width="auto"
                v-model="form">
                <el-form-item
                    v-for="(meta, key) in FORM_META"
                    :prop="key"
                    :label="$t(meta.label)"
                    :key="key">
                    <el-input
                        v-if="meta.type === 'text'"
                        v-model="form[key]" />

                    <el-select
                        v-else
                        v-model="form[key]">
                        <el-option
                            v-for="(option, idx) in meta.options"
                            :key="idx"
                            :label="$t(meta.optionLabel(option))"
                            :value="option" />
                    </el-select>
                </el-form-item>
            </el-form>

            <template #footer>
                <div class="dem-edit-footer">
                    <el-button @click="closeDialog">{{ $t(LOCAL("cancel")) }}</el-button>
                    <el-button
                        type="primary"
                        :loading="loading"
                        @click="handleSave"
                        >{{ $t(LOCAL("save")) }}</el-button
                    >
                </div>
            </template>
        </el-dialog>
    </dg-page-frame>
</template>

<script lang="ts" setup>
    /**
     * @file DgEmployeeManagment.vue
     * @author edocsitahw
     * @version 1.1
     * @date 2026/05/09 22:37
     * @desc
     * @copyright CC BY-NC-SA
     *
     * */
    import type { AccountInfo, AccountListResult } from "@/types/api";
    import DgPageFrame from "@/components/DgPageFrame.vue";
    import { ElMessageBox, ElMessage } from "element-plus";
    import { Nullable, StatusType } from "@/types/common";
    import { computed, reactive, ref, watch } from "vue";
    import { useAsyncState, until } from "@vueuse/core";
    import { accountApi, departmentApi } from "@/api";
    import DgSearch from "@/components/DgSearch.vue";
    import DgPanel from "@/components/DgPanel.vue";
    import { RoleType } from "@/types/common";

    type EmployeeInfo = AccountInfo & { index: number };

    interface EmployeeResult extends AccountListResult {
        list: EmployeeInfo[];
    }

    /* methods */
    const LOCAL = (key: string, type: string = "template") => `employee-management.${type}.${key}`;

    /* state */
    const currentPage = ref(1);
    const pageSize = ref(10);
    const keyword = ref(""); // 搜索关键词
    const isEdit = ref(false); // true:编辑, false:新增
    const currentEmployeeId = ref<number | null>(null);
    const loading = ref(false);

    const {
        state: employeeResult,
        isReady: employeeIsReady,
        execute: fetchEmployees
    } = useAsyncState<Nullable<EmployeeResult>>(
        async () => {
            const res = await accountApi.getAccountList({
                mark: 1,
                page: currentPage.value,
                size: pageSize.value,
                keyword: keyword.value || undefined
            });
            return {
                ...res,
                list: res.list.map((a, idx) => ({ ...a, index: (currentPage.value - 1) * pageSize.value + idx + 1 }))
            };
        },
        null,
        { immediate: true }
    );

    const { state: departments, execute: departmentFetch } = useAsyncState(departmentApi.getDepartmentList, [], {
        immediate: true
    });

    const dialogFormVisible = ref<boolean>(false);

    const searchInput = ref<string>("");

    const dialogFormIdx = ref<number>(0);

    const TABLE_KEYS = ["empNo", "name", "role", "deptName"] as const;

    const FORM_META = reactive({
        empNo: { type: "text", label: LOCAL("table-keys.empNo"), required: true, defaultValue: "" },
        name: { type: "text", label: LOCAL("table-keys.name"), required: true, defaultValue: "" },
        role: {
            type: "select",
            label: LOCAL("table-keys.role"),
            required: true,
            defaultValue: RoleType.EMPLOYEE,
            options: Object.values(RoleType).filter(v => typeof v === "number"),
            optionLabel: (role: RoleType) => `enum.role.${role}`
        },
        deptId: {
            type: "select",
            label: LOCAL("table-keys.deptName"),
            required: true,
            defaultValue: null,
            options: computed(() => departments.value.map(dept => dept.deptId)),
            optionLabel: (deptId: number) => departments.value.find(dept => dept.deptId === deptId)?.deptName || ""
        }
    });

    /* computed */

    const DEFAULT_FORM = Object.fromEntries(
        Object.keys(FORM_META).map(k => [k, FORM_META[k as keyof typeof FORM_META].defaultValue])
    ) as AccountInfo;
    const form = reactive<AccountInfo>(Object.assign({}, DEFAULT_FORM));

    /* methods */
    const fetchSearchSuggestions = (query: string, cb: (suggestions: string[]) => void) => {
        until(employeeIsReady)
            .toBe(true)
            .then(() => {
                const names = employeeResult.value?.list.map(acc => acc.name) || [];
                cb(names.filter(n => n.includes(query)));
            });
    };

    // 刷新员工列表
    const refreshList = () => {
        fetchEmployees();
    };

    // 保存员工（新增或编辑）
    const handleSave = async () => {
        // 简单校验
        if (!form.empNo || !form.name || form.deptId === null) {
            ElMessage.warning("请填写完整信息");
            return;
        }

        loading.value = true;

        try {
            if (isEdit.value && currentEmployeeId.value) {
                await accountApi.updateEmployee(currentEmployeeId.value, form);
                ElMessage.success("更新成功");
            } else {
                await accountApi.createEmployee(form);
                ElMessage.success("新增成功");
            }

            dialogFormVisible.value = false;
            refreshList();
        } catch (error: any) {
            ElMessage.error(error.message || "操作失败");
        } finally {
            loading.value = false;
        }
    };

    const handleAddEmployee = () => {
        isEdit.value = false;
        currentEmployeeId.value = null;
        Object.assign(form, DEFAULT_FORM);
        dialogFormVisible.value = true;
    };

    const handleSearchSelect = (value: string) => {
        console.log(value);
    };

    const handleEdit = (row: EmployeeInfo) => {
        isEdit.value = true;
        currentEmployeeId.value = row.employeeId;
        Object.assign(form, {
            empNo: row.empNo,
            name: row.name,
            role: row.role,
            deptId: row.deptId
        });
        dialogFormVisible.value = true;
    };

    // 重置密码
    const handleResetPassword = async (row: EmployeeInfo) => {
        try {
            await ElMessageBox.confirm(`确认重置员工 ${row.name} 的密码吗？`, "提示", { type: "warning" });
            await accountApi.resetPassword(row.employeeId);
            ElMessage.success("密码已重置为默认密码");
        } catch (error) {
            if (error !== "cancel") ElMessage.error("重置失败");
        }
    };

    // 禁用/启用账号
    const handleDisable = async (row: EmployeeInfo) => {
        const newStatus = row.status === StatusType.ENABLED ? StatusType.DISABLED : StatusType.ENABLED;
        const action = newStatus === StatusType.ENABLED ? "启用" : "禁用";
        try {
            await ElMessageBox.confirm(`确认${action}员工 ${row.name} 的账号吗？`, "提示", { type: "warning" });
            await accountApi.toggleStatus(row.employeeId, newStatus);
            ElMessage.success(`${action}成功`);
            refreshList();
        } catch (error) {
            if (error !== "cancel") ElMessage.error(`${action}失败`);
        }
    };

    const closeDialog = () => {
        dialogFormIdx.value = 0;
    };

    const handleDialogFormVisible = (done: Function) => {
        closeDialog();
        done();
    };

    /* watch */
    watch([currentPage, pageSize, keyword], () => {
        refreshList();
    });
</script>

<style lang="sass" scoped>

    .dem

        &-main

            &-toolbar
                background: white
                border-radius: 28px
                padding: 16px 24px
                margin-bottom: 28px
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.02)
                border: 1px solid #ecfdf5
                display: flex
                flex-wrap: wrap
                justify-content: space-between
                align-items: center
                gap: 16px

            &-emplist
                padding: 0 16px

                &-operation
                    display: flex
                    flex-direction: row
                    align-items: center
                    justify-content: center

        &-edit
            width: 100%

            &-form

                &-item
                    width: 100%

            &-footer
                display: flex
                flex-direction: row
                align-items: center
                justify-content: space-around
</style>
