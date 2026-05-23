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
        :title="$t(LOCAL('title'))"
        class="dg-department-attendance dda">
        <template #breadcrumb>
            <el-breadcrumb-item to="/data-view">
                {{ $t("common.link.data-view") }}
            </el-breadcrumb-item>
        </template>

        <!-- 筛选栏 -->
        <div class="dda-filters">
            <div class="dda-filters-item">
                <label>{{ $t(LOCAL("dept")) }}</label>

                <el-select
                    v-model="filters.deptId"
                    clearable
                    :placeholder="$t(LOCAL('select-dept'))">
                    <el-option
                        v-for="dept in departments"
                        :key="dept.deptId"
                        :label="dept.deptName"
                        :value="dept.deptId" />

                    <el-option
                        v-if="userStore.userInfo && userStore.userInfo.role === RoleType.ADMIN"
                        :label="$t(LOCAL('all-company'))"
                        value="all" />
                </el-select>
            </div>
            <div class="dda-filters-item">
                <label>{{ $t(LOCAL("start-date")) }}</label>
                <el-date-picker
                    v-model="filters.startDate"
                    type="date"
                    value-format="YYYY-MM-DD"
                    :placeholder="$t(LOCAL('select-start'))" />
            </div>
            <div class="dda-filters-item">
                <label>{{ $t(LOCAL("end-date")) }}</label>
                <el-date-picker
                    v-model="filters.endDate"
                    type="date"
                    value-format="YYYY-MM-DD"
                    :placeholder="$t(LOCAL('select-end'))" />
            </div>
            <div class="dda-filters-actions">
                <el-button
                    type="primary"
                    round
                    :loading="reportLoading"
                    @click="fetchReport">
                    <i class="fas fa-search" /> {{ $t("common.query") }}
                </el-button>
                <el-button
                    round
                    @click="exportReport">
                    <i class="fas fa-download" /> {{ $t("common.export") }}
                </el-button>
            </div>
        </div>

        <!-- 统计卡片 -->
        <div class="dda-stats">
            <div class="dda-stats-card">
                <div class="dda-stats-title">{{ $t(LOCAL("total-employees")) }}</div>
                <div class="dda-stats-value">{{ reportData?.totalEmployees ?? 0 }}</div>
            </div>
            <div class="dda-stats-card">
                <div class="dda-stats-title">{{ $t(LOCAL("avg-attendance-rate")) }}</div>
                <div class="dda-stats-value">{{ reportData?.avgRate ?? 0 }}%</div>
            </div>
            <div class="dda-stats-card">
                <div class="dda-stats-title">{{ $t(LOCAL("total-late")) }}</div>
                <div class="dda-stats-value">{{ reportData?.totalLate ?? 0 }}</div>
            </div>
            <div class="dda-stats-card">
                <div class="dda-stats-title">{{ $t(LOCAL("total-absent")) }}</div>
                <div class="dda-stats-value">{{ reportData?.totalAbsent ?? 0 }}</div>
            </div>
        </div>

        <!-- 表格 + 图表双栏 -->
        <div class="dda-two-columns">
            <!-- 考勤明细表格 -->
            <dg-panel class="dda-table-panel">
                <template #title>
                    <h3><i class="fas fa-table-list" /> {{ $t(LOCAL("detail-report")) }}</h3>
                </template>
                <template #badge>
                    <el-button
                        size="small"
                        round
                        @click="exportReport">
                        <i class="fas fa-file-excel" /> {{ $t("common.export") }}
                    </el-button>
                </template>
                <el-table
                    :data="reportData?.list || []"
                    v-loading="reportLoading"
                    stripe>
                    <el-table-column
                        v-for="coloumn in TABLE_COLUMNS"
                        :key="coloumn.prop"
                        :prop="coloumn.prop"
                        :label="$t(LOCAL(coloumn.label || coloumn.prop))" />
                    <el-table-column
                        prop="attendanceRate"
                        :label="$t(LOCAL('rate'))">
                        <template #default="{ row }">{{ row.attendanceRate }}%</template>
                    </el-table-column>
                    <el-table-column
                        :label="$t('common.operation')"
                        width="100">
                        <template #default="{ row }">
                            <el-button
                                link
                                type="primary"
                                @click="viewDetail(row)">
                                {{ $t("common.detail") }}
                            </el-button>
                        </template>
                    </el-table-column>
                </el-table>
            </dg-panel>

            <!-- 图表区域 -->
            <dg-panel class="dda-chart-panel">
                <template #title>
                    <h3><i class="fas fa-chart-pie" /> {{ $t(LOCAL("analysis")) }}</h3>
                </template>
                <template #badge>
                    <el-radio-group
                        v-model="chartType"
                        size="small">
                        <el-radio-button value="bar">{{ $t(LOCAL("bar-chart")) }}</el-radio-button>
                        <el-radio-button value="pie">{{ $t(LOCAL("pie-chart")) }}</el-radio-button>
                    </el-radio-group>
                </template>
                <div
                    ref="chartRef"
                    class="dda-chart-container"></div>
                <div class="dda-chart-note"> <i class="fas fa-chart-line" /> {{ $t(LOCAL("chart-note")) }} </div>
            </dg-panel>
        </div>
    </dg-page-frame>
</template>

<script lang="ts" setup>
    /**
     * @file DgDepartmentAttendance.vue
     * @author edocsitahw
     * @version 1.1
     * @date 2026/05/23 16:48
     * @desc
     * @copyright CC BY-NC-SA
     * */
    import DgPageFrame from "@/components/DgPageFrame.vue";
    import DgPanel from "@/components/DgPanel.vue";

    import { GridComponent, LegendComponent, TitleComponent, TooltipComponent } from "echarts/components";
    import { type Nullable, RoleType } from "@/types/common";
    import { onUnmounted, reactive, ref, watch } from "vue";
    import { BarChart, PieChart } from "echarts/charts";
    import { CanvasRenderer } from "echarts/renderers";
    import { departmentApi, reportApi } from "@/api";
    import useUserStore from "@/stores/user.store";
    import { useAsyncState } from "@vueuse/core";
    import { ElMessage } from "element-plus";
    import * as echarts from "echarts/core";
    import router from "@/router/router";
    import { useI18n } from "vue-i18n";


    interface Filters {
        deptId: string | number;
        startDate: string;
        endDate: string;
    }

    echarts.use([BarChart, PieChart, GridComponent, TooltipComponent, LegendComponent, TitleComponent, CanvasRenderer]);

    /* state */
    const userStore = useUserStore();

    const { t } = useI18n();

    const filters = reactive<Filters>({
        deptId: "all",
        startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10),
        endDate: new Date().toISOString().slice(0, 10)
    });

    const chartRef = ref<HTMLElement>();

    let chartInstance: Nullable<echarts.ECharts>;

    const chartType = ref<"bar" | "pie">("bar");

    let resizeHandler: () => void;

    const { state: departments } = useAsyncState(
        () =>
            departmentApi.getDepartmentList().then(resp => {
                if (
                    userStore.userInfo?.role !== RoleType.ADMIN && // 管理员可以看到所有部门
                    userStore.userInfo?.deptId
                )
                    filters.deptId = userStore.userInfo.deptId;

                return resp;
            }),
        [],
        { immediate: true }
    );

    const {
        state: reportData,
        execute: fetchReport,
        isLoading: reportLoading
    } = useAsyncState(
        () =>
            reportApi.getDepartmentReport({ startDate: filters.startDate, endDate: filters.endDate }).then(resp => {
                randomChart(resp.list);

                return resp;
            }),
        null,
        { immediate: true }
    );

    const TABLE_COLUMNS = [
        { prop: "name" },
        { prop: "empNo" },
        { prop: "deptName", label: "dept" },
        { prop: "shouldDays", label: "should-days" },
        { prop: "actualDays", label: "actual-days" },
        { prop: "normalDays", label: "normal" },
        { prop: "lateDays", label: "late" },
        { prop: "absentDays", label: "absent" }
    ];

    /* methods */
    const LOCAL = (key: string, type: string = "template") => `department-attendance.${type}.${key}`;

    const randomChart = (data: any[]) => {
        if (chartRef.value) {
            if (!chartInstance)
                chartInstance = echarts.init(chartRef.value, null, {
                    width: chartRef.value.clientWidth + "px",
                    height: chartRef.value.clientHeight + "px"
                });
            else
                chartInstance.clear();

            if (data.length) {
                if (chartType.value === "bar")
                    // 条形图
                    chartInstance.setOption({
                        tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
                        legend: {
                            data: Array.from({ length: 3 }).map((_, i) => t(LOCAL(`chart-legend.${i}`, "script")))
                        },
                        xAxis: {
                            type: "category",
                            data: data.map(item => item.name),
                            axisLabel: { rotate: 30, interval: 0 }
                        },
                        yAxis: { type: "value", name: t(LOCAL("chart-y-axis-name", "script")) },
                        series: [
                            {
                                name: t(LOCAL("chart-legend.0", "script")),
                                type: "bar",
                                data: data.map(item => item.normalDays || 0),
                                itemStyle: { color: "rgba(45,106,79,0.88)" }
                            },
                            {
                                name: t(LOCAL("chart-legend.1", "script")),
                                type: "bar",
                                data: data.map(item => item.lateDays || 0),
                                itemStyle: { color: "rgba(255,165,0,0.87)" }
                            },
                            {
                                name: t(LOCAL("chart-legend.2", "script")),
                                type: "bar",
                                data: data.map(item => item.absentDays || 0),
                                itemStyle: { color: "rgba(255,0,0,0.82)" }
                            }
                        ]
                    });
                // 饼图
                else
                    chartInstance.setOption({
                        tooltip: { trigger: "item" },
                        legend: { top: "bottom" },
                        series: [
                            {
                                type: "pie",
                                radius: "55%",
                                data: [
                                    {
                                        name: t(LOCAL("chart-legend.0", "script")),
                                        value: data.reduce((sum, i) => sum + (i.normalDays || 0), 0),
                                        itemStyle: { color: "#2d6a4f" }
                                    },
                                    {
                                        name: t(LOCAL("chart-legend.1", "script")),
                                        value: data.reduce((sum, i) => sum + (i.lateDays || 0), 0),
                                        itemStyle: { color: "#b45309" }
                                    },
                                    {
                                        name: t(LOCAL("chart-legend.2", "script")),
                                        value: data.reduce((sum, i) => sum + (i.absentDays || 0), 0),
                                        itemStyle: { color: "#c53030" }
                                    }
                                ],
                                emphasis: { scale: true }
                            }
                        ]
                    });
            }
            // 无数据
            else
                chartInstance.setOption({
                    title: { show: true, text: t(LOCAL("no-data")), left: "center", top: "center" }
                });

            if (!resizeHandler) {
                resizeHandler = () => {
                    if (chartRef.value && chartInstance)
                        chartInstance.resize({ width: chartRef.value.clientWidth, height: chartRef.value.clientHeight });
                };

                window.addEventListener("resize", resizeHandler);
            }
        }
    };

    const exportReport = async () => {
        try {
            const params: Parameters<typeof reportApi.exportDepartmentReport>[0] = {
                startDate: filters.startDate,
                endDate: filters.endDate
            };

            if (filters.deptId !== "all") params.deptId = filters.deptId;

            const blob = await reportApi.exportDepartmentReport(params);

            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");

            a.href = url;

            a.download = `考勤报表_${filters.startDate}_${filters.endDate}.xlsx`;

            document.body.appendChild(a);

            a.click();

            document.body.removeChild(a);

            URL.revokeObjectURL(url);

            ElMessage.success(t(LOCAL("export-success", "script")));
        } catch (error) {
            console.error(error);

            ElMessage.error(t(LOCAL("export-error", "script")));
        }
    };

    const viewDetail = (row: any) => {
        router.push({
            path: "/my-attendance",
            query: { empNo: row.empNo, startDate: filters.startDate, endDate: filters.endDate }
        });
    };

    /* watch */
    watch([reportData, chartType], () => randomChart(reportData.value?.list || []));

    /* onUnmounted */
    onUnmounted(() => window.removeEventListener("resize", resizeHandler));
</script>

<style lang="sass" scoped>
    @use "@/style/global" as *

    .dda
        &-filters
            background: var(--bg-card)
            border-radius: 28px
            padding: 20px 24px
            margin-bottom: 28px
            border: 1px solid var(--border-light)
            display: flex
            flex-wrap: wrap
            gap: 20px
            align-items: flex-end

            &-item
                flex: 1
                min-width: 160px
                label
                    display: block
                    font-size: 0.75rem
                    margin-bottom: 6px
                    color: var(--text-muted)
                :deep(.el-select), :deep(.el-date-editor)
                    width: 100%

            &-actions
                display: flex
                gap: 10px

        &-stats
            display: grid
            grid-template-columns: repeat(4, 1fr)
            gap: 20px
            margin-bottom: 28px

            @include mobile()
                grid-template-columns: repeat(2, 1fr)

            &-card
                background: var(--bg-card)
                border-radius: 28px
                padding: 18px 20px
                border: 1px solid var(--border-light)

            &-title
                font-size: 0.75rem
                color: var(--text-muted)
                margin-bottom: 8px
            &-value
                font-size: 1.8rem
                font-weight: 700
                color: var(--text-dark)

        &-two-columns
            display: grid
            grid-template-columns: 1fr 380px
            gap: 28px

            @include mobile()
                grid-template-columns: 1fr

        &-table-panel
        :deep(.el-table)
            font-size: 0.85rem

        &-chart
            &-container
                width: 100%
                height: 280px
            &-note
                margin-top: 16px
                text-align: center
                font-size: 0.75rem
                color: var(--text-muted)
</style>
