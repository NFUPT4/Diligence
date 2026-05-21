<!--
  - Copyright (c) 2026 NFUPT4. All rights reserved.
  - This source code is licensed under the CC BY-NC-SA
  - (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
  - This software is protected by copyright law. Reproduction, distribution, or use for commercial
  - purposes is prohibited without the organization's permission. If you have any questions or require
  - permission, please contact NFUPT4 https://gitee.com/nfupt4.
  -->

<template>

    <dg-shortcut @click="router.push(userInfo.role === RoleType.LEADER ? '/application-approve' : '/application-create')">

        <template #icon>

            <i class="fas fa-calendar-plus" />

        </template>

        <template #title>

            {{ $t('home.shortcut-approval.template.title') }}

        </template>

        <template #desc>

            {{ $t('home.shortcut-approval.template.desc') }}

        </template>

    </dg-shortcut>

</template>

<script lang="ts" setup>
    /**
     * @file DgShortcutApproval.vue
     * @author edocsitahw
     * @version 1.1
     * @date 2026/04/17 10:55
     * @desc 主页考勤申请快捷入口组件
     * @copyright CC BY-NC-SA
     * */
    import DgShortcut from "@/views/home/shortcut/DgShortcut.vue";

    import useUserStore from "@/stores/user.store";
    import { RoleType } from "@/types/common";
    import router from "@/router/router";
    import { storeToRefs } from "pinia";

    const { userInfo } = storeToRefs(useUserStore());
</script>

<style lang="sass" scoped></style>
