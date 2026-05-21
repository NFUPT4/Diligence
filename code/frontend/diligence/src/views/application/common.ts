/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file common.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/08 11:03
 * @desc 考勤审批组合式函数
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
import { useAsyncState } from "@vueuse/core";
import { applicationApi } from "@/api";
import { useI18n } from "vue-i18n";
import { computed } from "vue";


const { state: applicationsResult, execute: fetchApplications } = useAsyncState(applicationApi.getMyApplications, null, {
    immediate: true
});

/* computed */
const applications = computed(() => applicationsResult.value?.list);

export const useAppCreate = () => {
    /* state */
    const { t } = useI18n();

    /* methods */
    const LOCAL = (key: string, type: string = "template") => `application-create.${type}.${key}`;

    return {
        LOCAL,
        t,
        applications,
        fetchApplications
    }
}


export default useAppCreate;
