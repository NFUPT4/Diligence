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
            <h3 class="dac-title"
                ><i class="fas fa-pen-alt" />

                {{ $t(LOCAL("fill-form")) }}
            </h3>
        </template>

        <template #badge>
            <span class="dac-badge">{{ $t(LOCAL("required-fields")) }}</span>
        </template>

        <el-form
            class="dac-form"
            ref="formRef"
            :model="form"
            :rules="formRules"
            label-width="auto"
            label-position="left">
            <!-- 申请类型 -->
            <el-form-item
                prop="appType"
                :label="$t(LOCAL('app-type'))">
                <dg-select
                    v-model="form.appType"
                    :placeholder="$t(LOCAL('app-type'))">
                    <el-option
                        v-for="item in typeOptions"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value" />
                </dg-select>
            </el-form-item>

            <!-- 动态字段区域 -->
            <div class="dac-form-dynamic">
                <!-- 请假类型字段 -->
                <el-form-item
                    v-if="form.appType === ApplicationType.LEAVE"
                    :label="$t(LOCAL('leave-type'))"
                    prop="details.leaveType">
                    <dg-select v-model="form.details.leaveType">
                        <el-option
                            v-for="item in leaveOptions"
                            :key="item.value"
                            :label="item.label"
                            :value="item.value" />
                    </dg-select>
                </el-form-item>

                <!-- 加班补偿字段 -->
                <el-form-item
                    v-if="form.appType === ApplicationType.OVERTIME"
                    :label="$t(LOCAL('compensation'))"
                    prop="details.compensation">
                    <dg-select v-model="form.details.compensation">
                        <el-option
                            v-for="item in compensationOptions"
                            :key="item.value"
                            :label="item.label"
                            :value="item.value" />
                    </dg-select>
                </el-form-item>

                <!-- 外勤地点字段 -->
                <el-form-item
                    v-if="form.appType === ApplicationType.FIELD_WORK"
                    :label="$t(LOCAL('fieldwork-location'))"
                    prop="details.fieldworkLocation">
                    <dg-float-input
                        style="width: 100%"
                        v-model="form.details.fieldworkLocation"
                        :placeholder="$t(LOCAL('enter-location'))" />
                </el-form-item>

                <!-- 补卡字段 -->
                <template v-if="form.appType === ApplicationType.MAKEUP">
                    <el-form-item
                        :label="$t(LOCAL('makeup-date'))"
                        prop="details.makeupDate">
                        <el-date-picker
                            v-model="form.details.makeupDate"
                            type="date"
                            :placeholder="$t(LOCAL('select-date'))"
                            value-format="YYYY-MM-DD" />
                    </el-form-item>
                    <el-form-item
                        :label="$t(LOCAL('makeup-period'))"
                        prop="details.makeupPeriod">
                        <dg-select v-model="form.details.makeupPeriod">
                            <el-option
                                :label="$t(LOCAL('period-morning'))"
                                :value="MakeupPeriod.MORNING" />
                            <el-option
                                :label="$t(LOCAL('period-afternoon'))"
                                :value="MakeupPeriod.AFTERNOON" />
                        </dg-select>
                    </el-form-item>
                </template>
            </div>

            <!-- 起止时间 -->
            <el-form-item
                :label="$t(LOCAL('start-time'))"
                prop="startTime"
                required>
                <el-date-picker
                    v-model="form.startTime"
                    type="datetime"
                    :placeholder="$t(LOCAL('select-start'))"
                    value-format="YYYY-MM-DD HH:mm:ss"
                    :disabled-date="disabledStartDate" />
            </el-form-item>

            <el-form-item
                :label="$t(LOCAL('end-time'))"
                prop="endTime"
                required>
                <el-date-picker
                    v-model="form.endTime"
                    type="datetime"
                    :placeholder="$t(LOCAL('select-end'))"
                    value-format="YYYY-MM-DD HH:mm:ss"
                    :disabled-date="disabledEndDate" />
            </el-form-item>

            <!-- 事由 -->
            <el-form-item
                :label="$t(LOCAL('reason'))"
                prop="reason"
                required>
                <el-input
                    v-model="form.reason"
                    type="textarea"
                    :rows="4"
                    :placeholder="$t(LOCAL('reason-placeholder'))"
                    maxlength="500"
                    show-word-limit />
            </el-form-item>

            <!-- 附件上传 -->
            <el-form-item
                :label="$t(LOCAL('attachment'))"
                prop="attachmentUrl">
                <el-upload
                    ref="uploadRef"
                    class="dac-form-upload"
                    :file-list="fileList"
                    :limit="1"
                    :http-request="uploadFile"
                    :before-upload="beforeUpload"
                    drag>
                    <i class="fas fa-cloud-upload-alt" />
                    <div class="el-upload__text">{{ $t(LOCAL("drag-or-click")) }}</div>
                    <template #tip>
                        <div class="el-upload__tip">{{ $t(LOCAL("upload-tip")) }}</div>
                    </template>
                </el-upload>
            </el-form-item>

            <!-- 提交按钮 -->
            <el-form-item>
                <el-button
                    type="primary"
                    :loading="submitting"
                    @click="handleSubmit">
                    <i class="fas fa-paper-plane" /> {{ $t(LOCAL("submit")) }}
                </el-button>
            </el-form-item>
        </el-form>
    </dg-panel>
</template>

<script lang="ts" setup>
    /**
     * @file DacLeft.vue
     * @author edocsitahw
     * @version 1.1
     * @date 2026/05/07 23:03
     * @desc 考勤审批左半部分
     * @copyright CC BY-NC-SA
     * @todo
     * 1. 实现进度条
     * 2. 调整样式
     * */
    import DgFloatInput from "@/components/DgFloatInput.vue";
    import DgSelect from "@/components/DgSelect.vue";
    import DgPanel from "@/components/DgPanel.vue";

    import { ApplicationType, LeaveType, CompensationType, MakeupPeriod } from "@/types/common";
    import type { ApplicationCreateData } from "@/types/api";
    import {
        UploadRequestOptions,
        type FormRules,
        FormInstance,
        UploadProps,
        UploadFile,
        ElMessage
    } from "element-plus";
    import { applicationApi, otherApi } from "@/api";
    import { reactive, computed, ref } from "vue";
    import { Nullable } from "@/types/common";
    import useAppCreate from "./common";

    /* state */
    const { t, LOCAL, fetchApplications } = useAppCreate();

    const formRef = ref<Nullable<FormInstance>>(null);

    // 提交标志（象征加载）
    const submitting = ref(false);

    // 表单数据
    const form = reactive<ApplicationCreateData>({
        appType: ApplicationType.LEAVE,
        startTime: "",
        endTime: "",
        reason: "",
        attachmentUrl: "",
        details: {
            leaveType: LeaveType.ANNUAL,
            compensation: undefined,
            fieldworkLocation: "",
            makeupDate: "",
            makeupPeriod: undefined
        }
    });

    // 表单校验规则
    const formRules: FormRules = {
        type: [{ required: true, message: t(LOCAL("required-type")), trigger: "change" }],
        startTime: [
            {
                validator: (rule: never, value: string, callback: (error?: Error) => void) => {
                    if (!value) {
                        callback(new Error(t(LOCAL("required-start"))));
                        return;
                    }
                    if (form.endTime && new Date(value) >= new Date(form.endTime)) {
                        callback(new Error(t(LOCAL("start-before-end"))));
                        return;
                    }
                    callback();
                },
                trigger: "change"
            }
        ],
        endTime: [
            {
                validator: (rule: never, value: string, callback: (error?: Error) => void) => {
                    if (!value) {
                        callback(new Error(t(LOCAL("required-end"))));
                        return;
                    }
                    if (form.startTime && new Date(value) <= new Date(form.startTime)) {
                        callback(new Error(t(LOCAL("end-after-start"))));
                        return;
                    }
                    callback();
                },
                trigger: "change"
            }
        ],
        reason: [
            { required: true, message: t(LOCAL("required-reason")), trigger: "blur" },
            { min: 2, max: 500, message: t(LOCAL("reason-length")), trigger: "blur" }
        ],
        leaveType: [{ required: true, message: t(LOCAL("required-leave-type")), trigger: "change" }],
        compensation: [{ required: true, message: t(LOCAL("required-compensation")), trigger: "change" }],
        fieldworkLocation: [{ required: true, message: t(LOCAL("required-location")), trigger: "blur" }],
        makeupDate: [{ required: true, message: t(LOCAL("required-makeup-date")), trigger: "change" }],
        makeupPeriod: [{ required: true, message: t(LOCAL("required-makeup-period")), trigger: "change" }]
    };

    // 文件列表
    const fileList = reactive<UploadFile[]>([]);

    /* computed */
    const typeOptions = computed(() => [
        { label: t(LOCAL("type-leave")), value: ApplicationType.LEAVE },
        { label: t(LOCAL("type-overtime")), value: ApplicationType.OVERTIME },
        { label: t(LOCAL("type-fieldwork")), value: ApplicationType.FIELD_WORK },
        { label: t(LOCAL("type-makeup")), value: ApplicationType.MAKEUP }
    ]);

    const leaveOptions = computed(() => [
        { label: t(LOCAL("leave-annual")), value: LeaveType.ANNUAL },
        { label: t(LOCAL("leave-sick")), value: LeaveType.SICK },
        { label: t(LOCAL("leave-personal")), value: LeaveType.PERSONAL }
    ]);

    const compensationOptions = computed(() => [
        { label: t(LOCAL("compensation-money")), value: CompensationType.MONEY },
        { label: t(LOCAL("compensation-time")), value: CompensationType.TIME_OFF }
    ]);

    /* methods */
    // 日期禁用：开始日期不能早于今天
    const disabledStartDate = (time: Date) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return time < today;
    };

    const disabledEndDate = (time: Date) => {
        if (!form.startTime) return false;
        const start = new Date(form.startTime);
        start.setHours(0, 0, 0, 0);
        return time < start;
    };

    // 上传文件
    const uploadFile = async ({ file, onProgress, onSuccess, onError }: UploadRequestOptions) => {
        try {
            const formData = new FormData();
            formData.append("file", file);

            const response = await otherApi.upload({
                data: formData,
                onUploadProgress: progressEvent => {
                    //                const percent = Math.round((progressEvent.loaded * 100) / (progressEvent.total ?? 1));
                    //
                    //                const event: UploadProgressEvent = {
                    //                    percent,
                    //                };
                    //
                    //                onProgress(event); // 更新组件进度条
                }
            });

            onSuccess(response);
            form.attachmentUrl = response;
            ElMessage.success(t(LOCAL("upload-success", "script")));

            await fetchApplications();
        } catch (error) {
            onError(error as any);
            ElMessage.error(t(LOCAL("upload-failed", "script")));
        }
    };

    // 传前校验
    const beforeUpload: UploadProps["beforeUpload"] = file => {
        const isLt10M = file.size / 1024 / 1024 < 10;
        const isValidType = ["image/jpeg", "image/png", "application/pdf"].includes(file.type);

        if (!isValidType) {
            ElMessage.error(t(LOCAL("invalid-type", "script")));
            return false;
        }

        if (!isLt10M) {
            ElMessage.error(t(LOCAL("file-too-large", "script")));
            return false;
        }

        return true;
    };

    // 提交申请
    const handleSubmit = async () => {
        if (!formRef.value) return;

        submitting.value = true;

        await formRef.value.validate((valid: boolean) => {
            if (!valid) return;

            applicationApi
                .submitApplication(form)
                .then(async () => {
                    ElMessage.success(t(LOCAL("submit-success", "script")));

                    formRef.value?.resetFields();
                    form.attachmentUrl = "";
                    fileList.splice(0, fileList.length);

                    await fetchApplications();
                })
                .catch((err: Error) => ElMessage.error(err.message || t(LOCAL("submit-failed", "script"))));
        });

        submitting.value = false;
    };
</script>

<style lang="sass" scoped>
    @use "@/style/global" as *

    .dac
        &-form
            padding: 0 20px

            :deep(.el-form-item)
                margin-bottom: 20px
                display: flex
                flex-direction: column

            :deep(.el-form-item__label)
                display: block
                font-weight: 500
                font-size: 0.85rem
                margin-bottom: 8px
                color: #334155

            @mixin dg-select-style()
                width: 100%
                border-radius: 24px
                font-family: 'Inter', sans-serif
                font-size: 0.9rem
                outline: none
                transition: 0.2s
                background: white

                &:focus
                    border-color: #2d6a4f

            :deep(.el-input)
                width: 100%

            :deep(.el-input__wrapper)
                +dg-select-style()

            &-upload
                width: 100%

            :deep(.el-upload-dragger)
                border: 1.5px dashed #cbd5e1
                border-radius: 24px
                padding: 16px
                text-align: center
                cursor: pointer
                transition: 0.2s
                background: #fefaf5

                &:hover
                    border-color: #2d6a4f
                    background: #f9fefb

            :deep(.el-form-item__content)
                margin-left: unset !important

            :deep(.el-button)
                background: #2d6a4f
                color: white
                border: none
                width: 100%
                padding: 14px
                border-radius: 40px
                font-weight: 700
                font-size: 1rem
                cursor: pointer
                display: flex
                align-items: center
                justify-content: center
                gap: 10px
                margin-top: 8px
                transition: 0.2s
                height: 100%

            &-dynamic
                background: #fafcff
                border-radius: 24px
                padding: 16px
                margin-bottom: 20px
                border: 1px solid #eef2f0
</style>
