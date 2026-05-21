<!--
  - Copyright (c) 2026 NFUPT4. All rights reserved.
  - This source code is licensed under the CC BY-NC-SA
  - (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
  - This software is protected by copyright law. Reproduction, distribution, or use for commercial
  - purposes is prohibited without the organization's permission. If you have any questions or require
  - permission, please contact NFUPT4 https://gitee.com/nfupt4.
  -->

<template>
    <dg-page-frame :title="$t('organization.title')" class="dg-organization">
        <template #breadcrumb>
            <el-breadcrumb-item to="/system-management/organization">
                {{ $t('common.link.organization') }}
            </el-breadcrumb-item>
        </template>

        <div class="org-layout">
            <!-- 左侧部门树 -->
            <div class="org-left">
                <dg-panel>
                    <template #title>
                        <h3><i class="fas fa-sitemap" /> {{ $t('organization.department-tree') }}</h3>
                    </template>
                    <template #badge>
                        <el-button type="primary" size="small" @click="openAddRootDeptDialog">
                            <i class="fas fa-plus" /> {{ $t('organization.add-root') }}
                        </el-button>
                        <el-button size="small" @click="fetchTree">
                            <i class="fas fa-sync-alt" /> {{ $t('common.refresh') }}
                        </el-button>
                    </template>

                    <div class="tree-container">
                        <el-tree
                            ref="treeRef"
                            :data="treeData"
                            node-key="deptId"
                            :expand-on-click-node="false"
                            :default-expand-all="true"
                            :highlight-current="true"
                            @node-click="handleNodeClick"
                        >
                            <template #default="{ node, data }">
                                <span class="tree-node">
                                    <span class="node-label">{{ data.deptName }}</span>
                                    <span class="node-actions">
                                        <el-button link size="small" @click.stop="openSetLeaderDialog(data)">
                                            <i class="fas fa-user-tie" />
                                        </el-button>
                                        <el-button link size="small" @click.stop="openAddChildDialog(data)">
                                            <i class="fas fa-plus" />
                                        </el-button>
                                        <el-button link size="small" @click.stop="openEditDeptDialog(data)">
                                            <i class="fas fa-edit" />
                                        </el-button>
                                        <el-button link size="small" @click.stop="deleteDepartment(data)">
                                            <i class="fas fa-trash-alt" />
                                        </el-button>
                                    </span>
                                </span>
                            </template>
                        </el-tree>
                    </div>
                </dg-panel>
            </div>

            <!-- 右侧岗位列表 -->
            <div class="org-right">
                <dg-panel>
                    <template #title>
                        <h3><i class="fas fa-briefcase" /> {{ $t('organization.position-list') }}</h3>
                    </template>
                    <template #badge>
                        <el-button type="primary" size="small" @click="openAddPositionDialog" :disabled="!currentDeptId">
                            <i class="fas fa-plus" /> {{ $t('organization.add-position') }}
                        </el-button>
                    </template>

                    <el-table :data="positions" stripe v-loading="positionLoading">
                        <el-table-column prop="name" :label="$t('organization.position-name')" />
                        <el-table-column :label="$t('organization.department')">
                            <template #default="{ row }">
                                {{ getDeptName(row.deptId) }}
                            </template>
                        </el-table-column>
                        <el-table-column :label="$t('common.status')">
                            <template #default="{ row }">
                                <el-tag :type="row.status === 1 ? 'success' : 'danger'">
                                    {{ row.status === 1 ? $t('common.enabled') : $t('common.disabled') }}
                                </el-tag>
                            </template>
                        </el-table-column>
                        <el-table-column :label="$t('common.operation')" width="120">
                            <template #default="{ row }">
                                <el-button link @click="openEditPositionDialog(row)"><i class="fas fa-edit" /></el-button>
                                <el-button link @click="deletePosition(row)"><i class="fas fa-trash-alt" /></el-button>
                                <el-button link @click="togglePositionStatus(row)">
                                    <i :class="row.status === 1 ? 'fas fa-ban' : 'fas fa-check-circle'" />
                                </el-button>
                            </template>
                        </el-table-column>
                    </el-table>
                </dg-panel>
            </div>
        </div>

        <!-- 部门表单弹窗 -->
        <el-dialog v-model="deptDialogVisible" :title="deptDialogTitle" width="500px">
            <el-form :model="deptForm" label-width="100px">
                <el-form-item :label="$t('organization.dept-name')" required>
                    <el-input v-model="deptForm.name" />
                </el-form-item>
                <el-form-item :label="$t('organization.dept-status')">
                    <el-switch
                        v-model="deptForm.status"
                        :active-value="1"
                        :inactive-value="0"
                        active-text="启用"
                        inactive-text="禁用"
                    />
                </el-form-item>
                <el-form-item :label="$t('organization.dept-leader')">
                    <el-select v-model="deptForm.leaderId" clearable placeholder="请选择负责人" filterable>
                        <el-option
                            v-for="emp in employeeList"
                            :key="emp.id"
                            :label="emp.name"
                            :value="emp.id"
                        />
                    </el-select>
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="deptDialogVisible = false">{{ $t('common.cancel') }}</el-button>
                <el-button type="primary" @click="saveDepartment" :loading="saving">{{ $t('common.save') }}</el-button>
            </template>
        </el-dialog>

        <!-- 岗位表单弹窗 -->
        <el-dialog v-model="positionDialogVisible" :title="positionDialogTitle" width="500px">
            <el-form :model="positionForm" label-width="100px">
                <el-form-item :label="$t('organization.position-name')" required>
                    <el-input v-model="positionForm.name" />
                </el-form-item>
                <el-form-item :label="$t('organization.department')" required>
                    <el-select v-model="positionForm.deptId" placeholder="请选择部门" filterable>
                        <el-option
                            v-for="dept in flatDepartments"
                            :key="dept.deptId"
                            :label="dept.deptName"
                            :value="dept.deptId"
                        />
                    </el-select>
                </el-form-item>
                <el-form-item :label="$t('common.status')">
                    <el-switch
                        v-model="positionForm.status"
                        :active-value="1"
                        :inactive-value="0"
                        active-text="启用"
                        inactive-text="禁用"
                    />
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="positionDialogVisible = false">{{ $t('common.cancel') }}</el-button>
                <el-button type="primary" @click="savePosition" :loading="saving">{{ $t('common.save') }}</el-button>
            </template>
        </el-dialog>
    </dg-page-frame>
</template>

<script lang='ts' setup>
/**
 * @file DgOrganization.vue
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/21 20:45
 * @desc
 * @copyright CC BY-NC-SA
 * */
import DgPageFrame from '@/components/DgPageFrame.vue';
import DgPanel from '@/components/DgPanel.vue';

import { departmentApi, positionApi, employeeApi } from '@/api';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ref, reactive, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';


const { t } = useI18n();

// 部门树数据
const treeData = ref<any[]>([]);
const treeRef = ref();
const currentDeptId = ref<number | null>(null);

// 部门相关
const deptDialogVisible = ref(false);
const deptDialogTitle = ref('');
const deptForm = reactive({
    deptId: 0,
    name: '',
    parentId: null as number | null,
    leaderId: null as number | null,
    status: 1
});
const saving = ref(false);

// 岗位相关
const positions = ref<any[]>([]);
const positionLoading = ref(false);
const positionDialogVisible = ref(false);
const positionDialogTitle = ref('');
const positionForm = reactive({
    positionId: 0,
    name: '',
    deptId: 0,
    status: 1
});

// 员工列表（用于选择负责人）
const employeeList = ref<{ id: number; name: string; deptId: number }[]>([]);

// 扁平部门列表（用于岗位表单中部门下拉）
const flatDepartments = ref<{ deptId: number; deptName: string }[]>([]);

// 获取部门树
const fetchTree = async () => {
    try {
        const res = await departmentApi.getTree();
        treeData.value = res;
        // 同时拉取扁平部门列表
        await fetchFlatDepartments();
    } catch (err) {
        ElMessage.error(t('common.load-failed'));
    }
};

const fetchFlatDepartments = async () => {
    // 简单递归拉平
    const flatten = (nodes: any[]): any[] => {
        let result: any[] = [];
        for (const node of nodes) {
            result.push({ deptId: node.deptId, deptName: node.deptName });
            if (node.children) result.push(...flatten(node.children));
        }
        return result;
    };
    flatDepartments.value = flatten(treeData.value);
};

// 加载员工列表
const fetchEmployees = async () => {
    try {
        employeeList.value = await employeeApi.getSimpleList();
    } catch (err) {
        console.error(err);
    }
};

// 加载岗位（根据选中的部门）
const fetchPositions = async () => {
    if (!currentDeptId.value) {
        positions.value = [];
        return;
    }
    positionLoading.value = true;
    try {
        const res = await positionApi.getList(currentDeptId.value);
        positions.value = res;
    } catch (err) {
        ElMessage.error(t('common.load-failed'));
    } finally {
        positionLoading.value = false;
    }
};

// 点击部门树节点
const handleNodeClick = (data: any) => {
    currentDeptId.value = data.deptId;
    fetchPositions();
};

// 获取部门名称（用于岗位表格显示）
const getDeptName = (deptId: number) => {
    const dept = flatDepartments.value.find(d => d.deptId === deptId);
    return dept?.deptName || '--';
};

// ---------- 部门操作 ----------
const openAddRootDeptDialog = () => {
    deptForm.deptId = 0;
    deptForm.name = '';
    deptForm.parentId = null;
    deptForm.leaderId = null;
    deptForm.status = 1;
    deptDialogTitle.value = t('organization.add-root-dept');
    deptDialogVisible.value = true;
};

const openAddChildDialog = (parent: any) => {
    deptForm.deptId = 0;
    deptForm.name = '';
    deptForm.parentId = parent.deptId;
    deptForm.leaderId = null;
    deptForm.status = 1;
    deptDialogTitle.value = t('organization.add-child-dept', { name: parent.deptName });
    deptDialogVisible.value = true;
};

const openEditDeptDialog = (dept: any) => {
    deptForm.deptId = dept.deptId;
    deptForm.name = dept.deptName;
    deptForm.parentId = dept.parentId || null;
    deptForm.leaderId = dept.deptLeaderId || null;
    deptForm.status = dept.status;
    deptDialogTitle.value = t('organization.edit-dept');
    deptDialogVisible.value = true;
};

const openSetLeaderDialog = (dept: any) => {
    deptForm.deptId = dept.deptId;
    deptForm.name = dept.deptName;
    deptForm.parentId = dept.parentId || null;
    deptForm.leaderId = dept.deptLeaderId || null;
    deptForm.status = dept.status;
    deptDialogTitle.value = t('organization.set-leader');
    deptDialogVisible.value = true;
};

const saveDepartment = async () => {
    if (!deptForm.name.trim()) {
        ElMessage.warning(t('organization.dept-name-required'));
        return;
    }
    saving.value = true;
    try {
        if (deptForm.deptId === 0) {
            // 新增
            await departmentApi.create({
                name: deptForm.name,
                parentId: deptForm.parentId,
                leaderId: deptForm.leaderId,
                status: deptForm.status
            });
            ElMessage.success(t('common.add-success'));
        } else {
            // 编辑
            await departmentApi.update(deptForm.deptId, {
                name: deptForm.name,
                leaderId: deptForm.leaderId,
                status: deptForm.status
            });
            ElMessage.success(t('common.update-success'));
        }
        deptDialogVisible.value = false;
        await fetchTree();
        // 如果当前选中的部门被编辑，刷新岗位列表
        if (currentDeptId.value === deptForm.deptId) {
            await fetchPositions();
        }
    } catch (err: any) {
        ElMessage.error(err.msg || t('common.operation-failed'));
    } finally {
        saving.value = false;
    }
};

const deleteDepartment = async (dept: any) => {
    try {
        await ElMessageBox.confirm(
            t('organization.confirm-delete-dept', { name: dept.deptName }),
            t('common.warning'),
            { type: 'warning' }
        );
        await departmentApi.delete_(dept.deptId);
        ElMessage.success(t('common.delete-success'));
        await fetchTree();
        if (currentDeptId.value === dept.deptId) {
            currentDeptId.value = null;
            positions.value = [];
        }
    } catch (err: any) {
        if (err !== 'cancel') {
            ElMessage.error(err.msg || t('common.operation-failed'));
        }
    }
};

// ---------- 岗位操作 ----------
const openAddPositionDialog = () => {
    if (!currentDeptId.value) {
        ElMessage.warning(t('organization.select-dept-first'));
        return;
    }
    positionForm.positionId = 0;
    positionForm.name = '';
    positionForm.deptId = currentDeptId.value;
    positionForm.status = 1;
    positionDialogTitle.value = t('organization.add-position');
    positionDialogVisible.value = true;
};

const openEditPositionDialog = (pos: any) => {
    positionForm.positionId = pos.positionId;
    positionForm.name = pos.name;
    positionForm.deptId = pos.deptId;
    positionForm.status = pos.status;
    positionDialogTitle.value = t('organization.edit-position');
    positionDialogVisible.value = true;
};

const savePosition = async () => {
    if (!positionForm.name.trim()) {
        ElMessage.warning(t('organization.position-name-required'));
        return;
    }
    if (!positionForm.deptId) {
        ElMessage.warning(t('organization.select-dept'));
        return;
    }
    saving.value = true;
    try {
        if (positionForm.positionId === 0) {
            await positionApi.create({
                name: positionForm.name,
                deptId: positionForm.deptId,
                status: positionForm.status
            });
            ElMessage.success(t('common.add-success'));
        } else {
            await positionApi.update(positionForm.positionId, {
                name: positionForm.name,
                deptId: positionForm.deptId,
                status: positionForm.status
            });
            ElMessage.success(t('common.update-success'));
        }
        positionDialogVisible.value = false;
        await fetchPositions();
    } catch (err: any) {
        ElMessage.error(err.msg || t('common.operation-failed'));
    } finally {
        saving.value = false;
    }
};

const deletePosition = async (pos: any) => {
    try {
        await ElMessageBox.confirm(
            t('organization.confirm-delete-position', { name: pos.name }),
            t('common.warning'),
            { type: 'warning' }
        );
        await positionApi.delete_(pos.positionId);
        ElMessage.success(t('common.delete-success'));
        await fetchPositions();
    } catch (err: any) {
        if (err !== 'cancel') {
            ElMessage.error(err.msg || t('common.operation-failed'));
        }
    }
};

const togglePositionStatus = async (pos: any) => {
    const newStatus = pos.status === 1 ? 0 : 1;
    try {
        await positionApi.update(pos.positionId, { status: newStatus });
        ElMessage.success(newStatus === 1 ? t('common.enabled') : t('common.disabled'));
        await fetchPositions();
    } catch (err: any) {
        ElMessage.error(err.msg || t('common.operation-failed'));
    }
};

onMounted(() => {
    fetchTree();
    fetchEmployees();
});
</script>

<style lang='sass' scoped>
.dg-organization
    .org-layout
        display: grid
        grid-template-columns: 1fr 380px
        gap: 24px

        @media (max-width: 900px)
            grid-template-columns: 1fr

    .tree-container
        max-height: 500px
        overflow-y: auto

    .tree-node
        display: flex
        justify-content: space-between
        align-items: center
        width: 100%

        .node-actions
            visibility: hidden
            display: flex
            gap: 4px

        &:hover .node-actions
            visibility: visible

    .el-tree-node__content
        padding: 8px 0
</style>
