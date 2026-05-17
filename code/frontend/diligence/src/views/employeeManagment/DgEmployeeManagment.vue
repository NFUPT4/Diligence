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
                                        v-if="row.enable" />

                                    <i
                                        class="fas fa-check-circle"
                                        v-else />
                                </el-button>
                            </template>
                        </el-table-column>
                    </el-table>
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

                    <el-button type="primary">{{ $t(LOCAL("save")) }}</el-button>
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
    import { useAsyncState, until } from "@vueuse/core";
    import DgSearch from "@/components/DgSearch.vue";
    import DgPanel from "@/components/DgPanel.vue";
    import type { Nullable } from "@/types/common";
    import { computed, reactive, ref } from "vue";
    import { RoleType } from "@/types/common";
    import { accountApi } from "@/api";

    type EmployeeInfo = AccountInfo & { index: number };

    interface EmployeeResult extends AccountListResult {
        list: EmployeeInfo[];
    }

    /* methods */
    const LOCAL = (key: string, type: string = "template") => `employee-management.${type}.${key}`;

    /* state */
    const currentPage = ref(1);

    const { state: employeeResult, isReady: employeeIsReady } = useAsyncState<Nullable<EmployeeResult>>(
        async () =>
            accountApi
                .getAccountList({ mark: 1, page: currentPage.value, size: 10 })
                .then(res => ({ ...res, list: res.list.map((a, idx) => ({ ...a, index: idx + 1 })) })),
        null,
        {
            immediate: true
        }
    );

    const searchInput = ref<string>("");

    const dialogFormIdx = ref<number>(0);

    const TABLE_KEYS = ["empNo", "name", "role", "deptName"] as const;

    const FORM_META: Record<"empNo" | "name" | "role" | "deptId", any> = {
        empNo: {
            type: "text",
            label: LOCAL("table-keys.empNo"),
            defaultValue: ""
        },
        name: {
            type: "text",
            label: LOCAL("table-keys.name"),
            defaultValue: ""
        },
        role: {
            type: "select",
            label: LOCAL("table-keys.role"),
            defaultValue: 0,
            options: Object.values(RoleType).filter(v => typeof v !== "string"),
            optionLabel: (role: RoleType) => `enum.role.${role}`
        },
        deptId: {
            type: "select",
            label: LOCAL("table-keys.deptName"),
            defaultValue: 0
        }
    };

    const DEFAULT_FORM = Object.fromEntries(
        Object.keys(FORM_META).map(k => [k, FORM_META[k as keyof typeof FORM_META].defaultValue])
    ) as AccountInfo;
    const form = reactive<AccountInfo>(Object.assign({}, DEFAULT_FORM));

    /* computed */
    const dialogFormVisible = computed({
        get: () => dialogFormIdx.value,
        set: (val: boolean) => {
            if (!val) dialogFormIdx.value = 0;
        }
    });

    /* methods */
    const fetchSearchSuggestions = (query: string, cb: (suggestions: string[]) => void) => {
        until(employeeIsReady)
            .toBe(true)
            .then(() => cb(employeeResult.value?.list.map(account => account.name) || []));
    };

    const handleAddEmployee = () => {
        dialogFormIdx.value = -1;

        Object.assign(form, DEFAULT_FORM);
    };

    const handleSearchSelect = (value: string) => {
        console.log(value);
    };

    const handleEdit = (row: EmployeeInfo) => {
        dialogFormIdx.value = row.index;

        Object.assign(form, row);
    };

    const handleResetPassword = (row: EmployeeInfo) => {};

    const handleDisable = (row: EmployeeInfo) => {};

    const closeDialog = () => {
        dialogFormIdx.value = 0;
    };

    const handleDialogFormVisible = (done: Function) => {
        closeDialog();
        done();
    };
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
