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
        class="dg-clock-rule-config dcrc"
        :title="$t(LOCAL('title'))">
        <template #breadcrumb>
            <el-breadcrumb-item>
                {{ $t("common.link.rule-config") }}
            </el-breadcrumb-item>
        </template>

        <main class="dcrc-main">
            <el-segmented
                v-model="configType"
                :options="options" />

            <!-- 地点管理 -->
            <dg-panel v-if="configType === ConfigType.LOCATION">
                <template #title>
                    <h1 class="dcrc-title"><i class="fas fa-map-marker-alt" />{{ $t(LOCAL("location-list")) }} </h1>
                </template>

                <template #badge>
                    <el-button
                        round
                        type="primary"
                        @click="handleAddLocation">
                        <i class="fas fa-plus" />{{ $t(LOCAL("add-location")) }}
                    </el-button>
                </template>

                <el-table
                    :data="locations"
                    :header-cell-style="{ textAlign: 'center' }"
                    stripe
                    v-loading="locationsLoading">

                    <el-table-column
                        fixed
                        type="selection" />

                    <el-table-column
                        v-for="key in LOCATION_KEYS"
                        :key="key"
                        :prop="key"
                        :label="$t(LOCAL(`location-keys.${key}`))" />

                    <el-table-column
                        fixed="right"
                        align="center"
                        :label="$t(LOCAL('location-keys.operation'))">
                        <template #default="{ row }">
                            <el-button
                                plain
                                circle
                                @click="handleEditLocation(row)"
                                ><i class="fas fa-edit"
                            /></el-button>
                            <el-button
                                plain
                                circle
                                @click="handleDeleteLocation(row)"
                                ><i class="fas fa-trash-alt"
                            /></el-button>
                            <el-button
                                plain
                                circle
                                @click="handleToggleLocationStatus(row)">
                                <i
                                    class="fas fa-ban"
                                    v-if="row.status === 1" />
                                <i
                                    class="fas fa-check-circle"
                                    v-else />
                            </el-button>
                        </template>
                    </el-table-column>
                </el-table>
                <div class="dcrc-pagination">
                    <el-pagination
                        v-model:current-page="locationPage"
                        v-model:page-size="locationSize"
                        :total="locationTotal"
                        layout="total, sizes, prev, pager, next"
                        @size-change="fetchLocations"
                        @current-change="fetchLocations" />
                </div>
            </dg-panel>

            <!-- 考勤组管理 -->
            <dg-panel v-if="configType === ConfigType.GROUP">
                <template #title>
                    <h1 class="dcrc-title"><i class="fas fa-users" />{{ $t(LOCAL("group-list")) }}</h1>
                </template>
                <template #badge>
                    <el-button
                        round
                        type="primary"
                        @click="handleAddGroup">
                        <i class="fas fa-plus" />{{ $t(LOCAL("add-group")) }}
                    </el-button>
                </template>
                <el-table
                    :data="groups"
                    stripe
                    v-loading="locationsLoading">
                    <el-table-column
                        prop="groupId"
                        label="ID"
                        width="80" />
                    <el-table-column
                        prop="groupName"
                        :label="$t(LOCAL('group-keys.groupName'))" />
                    <el-table-column
                        prop="rule.ruleName"
                        :label="$t(LOCAL('group-keys.ruleName'))" />
                    <el-table-column
                        prop="department.deptName"
                        :label="$t(LOCAL('group-keys.deptName'))" />
                    <el-table-column
                        prop="status"
                        :label="$t(LOCAL('group-keys.status'))">
                        <template #default="{ row }">
                            <el-tag :type="row.status === 1 ? 'success' : 'danger'">
                                {{ row.status === 1 ? $t("common.enabled") : $t("common.disabled") }}
                            </el-tag>
                        </template>
                    </el-table-column>
                    <el-table-column
                        fixed="right"
                        align="center"
                        :label="$t(LOCAL('location-keys.operation'))">
                        <template #default="{ row }">
                            <el-button
                                plain
                                circle
                                @click="handleEditGroup(row)"
                                ><i class="fas fa-edit"
                            /></el-button>
                            <el-button
                                plain
                                circle
                                @click="handleDeleteGroup(row)"
                                ><i class="fas fa-trash-alt"
                            /></el-button>
                            <el-button
                                plain
                                circle
                                @click="handleToggleGroupStatus(row)">
                                <i
                                    class="fas fa-ban"
                                    v-if="row.status === 1" />
                                <i
                                    class="fas fa-check-circle"
                                    v-else />
                            </el-button>
                        </template>
                    </el-table-column>
                </el-table>
                <div class="dcrc-pagination">
                    <el-pagination
                        v-model:current-page="groupPage"
                        v-model:page-size="groupSize"
                        :total="groupTotal"
                        layout="total, sizes, prev, pager, next"
                        @size-change="fetchGroups"
                        @current-change="fetchGroups" />
                </div>
            </dg-panel>

            <!-- 考勤规则管理 -->
            <dg-panel v-if="configType === ConfigType.CLOCK">
                <template #title>
                    <h1 class="dcrc-title"><i class="fas fa-clock" />{{ $t(LOCAL("rule-list")) }}</h1>
                </template>
                <template #badge>
                    <el-button
                        round
                        type="primary"
                        @click="handleAddRule">
                        <i class="fas fa-plus" />{{ $t(LOCAL("add-rule")) }}
                    </el-button>
                </template>
                <el-table
                    :data="rules"
                    stripe
                    v-loading="locationsLoading">

                    <el-table-column
                        prop="ruleId"
                        label="ID"
                        width="80" />

                    <el-table-column
                        prop="ruleName"
                        :label="$t(LOCAL('rule-keys.ruleName'))" />

                    <el-table-column
                        prop="ruleType"
                        :label="$t(LOCAL('rule-keys.ruleType'))">
                        <template #default="{ row }">
                            {{
                                row.ruleType === 0
                                    ? $t(LOCAL("multi-slot"))
                                    : $t(LOCAL("total-hours"))
                            }}
                        </template>
                    </el-table-column>
                    <el-table-column
                        prop="lateMinutes"
                        :label="$t(LOCAL('rule-keys.lateMinutes'))" />
                    <el-table-column
                        prop="earlyMinutes"
                        :label="$t(LOCAL('rule-keys.earlyMinutes'))" />
                    <el-table-column
                        fixed="right"
                        align="center"
                        :label="$t(LOCAL('location-keys.operation'))">
                        <template #default="{ row }">
                            <el-button
                                plain
                                circle
                                @click="handleEditRule(row)"
                                ><i class="fas fa-edit"
                            /></el-button>
                            <el-button
                                plain
                                circle
                                @click="handleDeleteRule(row)"
                                ><i class="fas fa-trash-alt"
                            /></el-button>
                        </template>
                    </el-table-column>
                </el-table>
                <div class="dcrc-pagination">
                    <el-pagination
                        v-model:current-page="rulePage"
                        v-model:page-size="ruleSize"
                        :total="ruleTotal"
                        layout="total, sizes, prev, pager, next"
                        @size-change="fetchRules"
                        @current-change="fetchRules" />
                </div>
            </dg-panel>
        </main>

        <!-- 地点表单弹窗 -->
        <el-dialog
            v-model="locationDialogVisible"
            :title="locationDialogTitle"
            width="600px">
            <el-form
                :model="locationForm"
                label-width="100px">

                <el-form-item
                    :label="$t(LOCAL('location-keys.locName'))"
                    required>
                    <el-input v-model="locationForm.locName" />
                </el-form-item>

                <el-form-item
                    :label="$t(LOCAL('location-keys.address'))"
                    required>
                    <el-input v-model="locationForm.address" />
                </el-form-item>

                <el-form-item
                    :label="$t(LOCAL('location-keys.longitude'))"
                    required>
                    <el-input-number
                        v-model="locationForm.longitude"
                        :precision="7"
                        :step="0.0001" />
                </el-form-item>

                <el-form-item
                    :label="$t(LOCAL('location-keys.latitude'))"
                    required>
                    <el-input-number
                        v-model="locationForm.latitude"
                        :precision="7"
                        :step="0.0001" />
                </el-form-item>

                <el-form-item
                    :label="$t(LOCAL('location-keys.radius'))"
                    required>
                    <el-input-number
                        v-model="locationForm.radius"
                        :min="0"
                        :step="10" />
                </el-form-item>

            </el-form>
            <template #footer>
                <el-button @click="locationDialogVisible = false">{{ $t("common.cancel") }}</el-button>
                <el-button
                    type="primary"
                    @click="saveLocation"
                    :loading="saving"
                    >{{ $t("common.save") }}</el-button
                >
            </template>
        </el-dialog>

        <!-- 考勤组表单弹窗（简化版，实际需要选择规则、地点、部门） -->
        <el-dialog
            v-model="groupDialogVisible"
            :title="groupDialogTitle"
            width="700px">
            <el-form
                :model="groupForm"
                label-width="120px">

                <el-form-item
                    :label="$t(LOCAL('group-keys.groupName'))"
                    required>
                    <el-input v-model="groupForm.groupName" />
                </el-form-item>

                <el-form-item
                    :label="$t(LOCAL('group-keys.ruleId'))"
                    required>
                    <el-select
                        v-model="groupForm.ruleId"
                        placeholder="请选择考勤规则">
                        <el-option
                            v-for="r in rules"
                            :key="r.ruleId"
                            :label="r.ruleName"
                            :value="r.ruleId" />
                    </el-select>
                </el-form-item>

                <el-form-item
                    :label="$t(LOCAL('group-keys.deptId'))"
                    required>
                    <el-select
                        v-model="groupForm.deptId"
                        placeholder="请选择部门">
                        <el-option
                            v-for="d in departments"
                            :key="d.deptId"
                            :label="d.deptName"
                            :value="d.deptId" />
                    </el-select>
                </el-form-item>

                <el-form-item :label="$t(LOCAL('group-keys.locations'))">
                    <el-select
                        v-model="groupForm.locationIds"
                        multiple
                        placeholder="请选择关联地点">
                        <el-option
                            v-for="loc in locations"
                            :key="loc.locId"
                            :label="loc.locName"
                            :value="loc.locId" />
                    </el-select>
                </el-form-item>

            </el-form>
            <template #footer>
                <el-button @click="groupDialogVisible = false">{{ $t("common.cancel") }}</el-button>
                <el-button
                    type="primary"
                    @click="saveGroup"
                    :loading="saving"
                    >{{ $t("common.save") }}</el-button
                >
            </template>
        </el-dialog>

        <!-- 考勤规则表单弹窗（支持多时段和总时长） -->
        <el-dialog
            v-model="ruleDialogVisible"
            :title="ruleDialogTitle"
            width="700px"
            v-loading="locationsLoading">
            <el-form
                :model="ruleForm"
                label-width="120px">
                <el-form-item
                    :label="$t(LOCAL('rule-keys.ruleName'))"
                    required>
                    <el-input v-model="ruleForm.ruleName" />
                </el-form-item>
                <el-form-item
                    :label="$t(LOCAL('rule-keys.ruleType'))"
                    required>
                    <el-radio-group v-model="ruleForm.ruleType">
                        <el-radio :label="0">{{ $t(LOCAL("multi-slot")) }}</el-radio>
                        <el-radio :label="1">{{ $t(LOCAL("total-hours")) }}</el-radio>
                    </el-radio-group>
                </el-form-item>
                <el-form-item :label="$t(LOCAL('rule-keys.lateMinutes'))">
                    <el-input-number
                        v-model="ruleForm.lateMinutes"
                        :min="0"
                        :step="5" />
                </el-form-item>
                <el-form-item :label="$t(LOCAL('rule-keys.earlyMinutes'))">
                    <el-input-number
                        v-model="ruleForm.earlyMinutes"
                        :min="0"
                        :step="5" />
                </el-form-item>

                <!-- 多时段规则：时段列表 -->
                <template v-if="ruleForm.ruleType === 0">
                    <el-divider>{{ $t(LOCAL("slot-list")) }}</el-divider>
                    <div
                        v-for="(slot, idx) in ruleForm.slots"
                        :key="idx"
                        class="dcrc-slot-item">
                        <el-input
                            v-model="slot.slotName"
                            placeholder="时段名称"
                            style="width: 150px" />
                        <el-time-picker
                            v-model="slot.startTime"
                            format="HH:mm:ss"
                            value-format="HH:mm:ss"
                            placeholder="开始时间" />
                        <el-time-picker
                            v-model="slot.endTime"
                            format="HH:mm:ss"
                            value-format="HH:mm:ss"
                            placeholder="结束时间" />
                        <el-select
                            v-model="slot.locationId"
                            placeholder="打卡地点"
                            style="width: 150px">
                            <el-option
                                v-for="loc in locations"
                                :key="loc.locId"
                                :label="loc.name"
                                :value="loc.locId" />
                        </el-select>
                        <el-button
                            @click="removeSlot(idx)"
                            circle
                            size="small"><i class="fas fa-trash" /> </el-button>
                    </div>
                    <el-button
                        @click="addSlot"
                        ><i class="fas fa-plus" />添加时段</el-button
                    >
                </template>

                <!-- 总时长规则 -->
                <template v-if="ruleForm.ruleType === 1">
                    <el-form-item :label="$t(LOCAL('rule-keys.totalMinutes'))">
                        <el-input-number
                            v-model="ruleForm.totalMinutes"
                            :min="0"
                            :step="30" />
                    </el-form-item>
                    <el-form-item :label="$t(LOCAL('rule-keys.coreHours'))">
                        <el-time-picker
                            v-model="ruleForm.coreHours"
                            format="HH:mm:ss"
                            value-format="HH:mm:ss"
                            placeholder="核心时段开始时间" />
                    </el-form-item>
                </template>
            </el-form>
            <template #footer>
                <el-button @click="ruleDialogVisible = false">{{ $t("common.cancel") }}</el-button>
                <el-button
                    type="primary"
                    @click="saveRule"
                    :loading="saving"
                    >{{ $t("common.save") }}</el-button
                >
            </template>
        </el-dialog>
    </dg-page-frame>
</template>

<script lang="ts" setup>
    /**
     * @file DgClockRuleConfig.vue
     * @author edocsitahw
     * @version 1.1
     * @date 2026/05/15 15:28
     * @desc
     * @copyright CC BY-NC-SA
     * */
    import DgPageFrame from "@/components/DgPageFrame.vue";
    import DgPanel from "@/components/DgPanel.vue";
    import { computed, ref, watch } from "vue";
    import { useI18n } from "vue-i18n";
    import { ElMessage, ElMessageBox } from "element-plus";
    import { locationApi, groupApi, ruleApi, departmentApi } from "@/api";
    import { useAsyncState } from "@vueuse/core";

    enum ConfigType {
        LOCATION,
        GROUP,
        CLOCK
    }

    const LOCAL = (key: string, type = "template") => `rule-config.${type}.${key}`;
    const { t } = useI18n();

    // ========== 全局状态 ==========
    const configType = ref(ConfigType.LOCATION);
    const options = computed(() => [
        { label: t(LOCAL("location-management")), value: ConfigType.LOCATION },
        { label: t(LOCAL("group-management")), value: ConfigType.GROUP },
        { label: t(LOCAL("rule-management")), value: ConfigType.CLOCK }
    ]);
    const saving = ref(false);

    // ========== 地点管理 ==========
    const locationPage = ref(1);
    const locationSize = ref(10);
    const locationTotal = ref(0);
    const locationDialogVisible = ref(false);
    const locationDialogTitle = ref("");
    const locationForm = ref({ locId: 0, locName: "", address: "", longitude: 0, latitude: 0, radius: 100, status: 1 });
    const LOCATION_KEYS = ["locName", "address", "longitude", "latitude", "radius"];

    const { state: locationsResult, isLoading: locationsLoading, execute: fetchLocations } = useAsyncState(
        () => locationApi.getList({ page: locationPage.value, size: locationSize.value }),
        null,
        { immediate: true }
    );

    const locations = computed(() => locationsResult.value?.list || []);

    watch([locationPage, locationSize], () => fetchLocations(), { immediate: true });

    const handleAddLocation = () => {
        locationForm.value = { locId: 0, locName: "", address: "", longitude: 0, latitude: 0, radius: 100, status: 1 };
        locationDialogTitle.value = t(LOCAL("add-location"));
        locationDialogVisible.value = true;
    };
    const handleEditLocation = (row: any) => {
        locationForm.value = { ...row };
        locationDialogTitle.value = t(LOCAL("edit-location"));
        locationDialogVisible.value = true;
    };
    const saveLocation = async () => {
        saving.value = true;
        try {
            if (locationForm.value.locId) {
                await locationApi.update(locationForm.value.locId, locationForm.value);
                ElMessage.success("更新成功");
            } else {
                await locationApi.create(locationForm.value);
                ElMessage.success("添加成功");
            }
            locationDialogVisible.value = false;
            fetchLocations();
        } catch (e) {
            ElMessage.error("操作失败");
        } finally {
            saving.value = false;
        }
    };
    const handleDeleteLocation = async (row: any) => {
        await ElMessageBox.confirm("确认删除该地点吗？", "提示", { type: "warning" });
        await locationApi.delete_(row.locId);
        ElMessage.success("删除成功");
        fetchLocations();
    };
    const handleToggleLocationStatus = async (row: any) => {
        const newStatus = row.status === 1 ? 0 : 1;

        await locationApi.update(row.locId, { status: newStatus });

        ElMessage.success(newStatus === 1 ? "已启用" : "已禁用");
        fetchLocations();
    };

    // ========== 考勤组管理 ==========
    const groupPage = ref(1);
    const groupSize = ref(10);
    const groupTotal = ref(0);
    const groups = ref<any[]>([]);
    const groupDialogVisible = ref(false);
    const groupDialogTitle = ref("");
    const groupForm = ref({ groupId: 0, groupName: "", ruleId: 0, deptId: 0, locationIds: [] as number[], status: 1 });
    const departments = ref<{ deptId: number; deptName: string }[]>([]);

    const fetchGroups = async () => {
        locationsLoading.value = true;
        try {
            const res = await groupApi.getList({ page: groupPage.value, size: groupSize.value });

            groups.value = res.list;

            groupTotal.value = res.total;
        } catch (e) {
            ElMessage.error("加载考勤组失败");
        } finally {
            locationsLoading.value = false;
        }
    };

    watch([groupPage, groupSize], fetchGroups, { immediate: true });

    const fetchDepartments = async () => {
        departments.value = await departmentApi.getDepartmentList();
    };

    fetchDepartments();

    const handleAddGroup = () => {
        groupForm.value = { groupId: 0, groupName: "", ruleId: 0, deptId: 0, locationIds: [], status: 1 };
        groupDialogTitle.value = t(LOCAL("add-group"));
        groupDialogVisible.value = true;
    };
    const handleEditGroup = (row: any) => {
        groupForm.value = { ...row, locationIds: row.locations?.map((l: any) => l.locId) || [] };
        groupDialogTitle.value = t(LOCAL("edit-group"));
        groupDialogVisible.value = true;
    };
    const saveGroup = async () => {
        saving.value = true;
        try {
            if (groupForm.value.groupId) {
                await groupApi.update(groupForm.value.groupId, groupForm.value);
                ElMessage.success("更新成功");
            } else {
                await groupApi.create(groupForm.value);
                ElMessage.success("添加成功");
            }
            groupDialogVisible.value = false;
            fetchGroups();
        } catch (e) {
            ElMessage.error("操作失败");
        } finally {
            saving.value = false;
        }
    };
    const handleDeleteGroup = async (row: any) => {
        await ElMessageBox.confirm("确认删除该考勤组吗？", "提示", { type: "warning" });
        await groupApi.delete_(row.groupId);
        ElMessage.success("删除成功");
        fetchGroups();
    };
    const handleToggleGroupStatus = async (row: any) => {
        const newStatus = row.status === 1 ? 0 : 1;

        await groupApi.update(row.groupId, { status: newStatus });

        ElMessage.success(newStatus === 1 ? "已启用" : "已禁用");
        fetchGroups();
    };

    // ========== 考勤规则管理 ==========
    const rulePage = ref(1);
    const ruleSize = ref(10);
    const ruleTotal = ref(0);
    const rules = ref<any[]>([]);
    const ruleDialogVisible = ref(false);
    const ruleDialogTitle = ref("");
    const ruleForm = ref({
        ruleId: 0,
        ruleName: "",
        ruleType: 0,
        lateMinutes: 30,
        earlyMinutes: 30,
        slots: [] as any[],
        totalMinutes: 480,
        coreHours: "10:00:00"
    });

    const fetchRules = async () => {
        locationsLoading.value = true;
        try {
            const res = await ruleApi.getList({ page: rulePage.value, size: ruleSize.value });

            rules.value = res.list;

            ruleTotal.value = res.total;
        } catch (e) {
            ElMessage.error("加载规则失败");
        } finally {
            locationsLoading.value = false;
        }
    };

    watch([rulePage, ruleSize], fetchRules, { immediate: true });

    const handleAddRule = () => {
        ruleForm.value = {
            ruleId: 0,
            ruleName: "",
            ruleType: 0,
            lateMinutes: 30,
            earlyMinutes: 30,
            slots: [],
            totalMinutes: 480,
            coreHours: "10:00:00"
        };
        ruleDialogTitle.value = t(LOCAL("add-rule"));
        ruleDialogVisible.value = true;
    };
    const handleEditRule = async (row: any) => {
        // 加载规则详情（包含时段/总时长数据）
        const detail = await ruleApi.getDetail(row.ruleId);

        ruleForm.value = { ...detail };

        ruleDialogTitle.value = t(LOCAL("edit-rule"));
        ruleDialogVisible.value = true;
    };
    const addSlot = () => {
        ruleForm.value.slots.push({ slotName: "", startTime: "09:00:00", endTime: "18:00:00", locationId: null });
    };
    const removeSlot = (idx: number) => {
        ruleForm.value.slots.splice(idx, 1);
    };
    const saveRule = async () => {
        saving.value = true;
        try {
            if (ruleForm.value.ruleId) {
                await ruleApi.update(ruleForm.value.ruleId, ruleForm.value);
                ElMessage.success("更新成功");
            } else {
                await ruleApi.create(ruleForm.value);
                ElMessage.success("添加成功");
            }
            ruleDialogVisible.value = false;
            fetchRules();
        } catch (e) {
            ElMessage.error("操作失败");
        } finally {
            saving.value = false;
        }
    };
    const handleDeleteRule = async (row: any) => {
        await ElMessageBox.confirm("确认删除该考勤规则吗？", "提示", { type: "warning" });
        await ruleApi.delete_(row.ruleId);
        ElMessage.success("删除成功");
        fetchRules();
    };
</script>

<style lang="sass" scoped>

    .dcrc-main
        padding: 20px
    .dcrc-pagination
        margin-top: 20px
        display: flex
        justify-content: flex-end
    .dcrc-slot-item
        display: flex
        gap: 10px
        margin-bottom: 10px
        align-items: center
</style>
