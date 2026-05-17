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

            <dg-panel v-if="configType === ConfigType.LOCATION">
                <template #title>
                    <h1 class="dcrc-title"><i class="fas fa-map-marker-alt" />{{ $t(LOCAL("location-list")) }} </h1>
                </template>

                <template #badge>
                    <el-button round> <i class="fas fa-plus" />{{ $t(LOCAL("add-location")) }} </el-button>
                </template>

                <el-table
                    :data="locations"
                    :header-cell-style="{ textAlign: 'center' }">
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
                                @click="handleEdit(row)">
                                <i class="fas fa-edit" />
                            </el-button>

                            <el-button
                                plain
                                circle
                                @click="handleDelete(row)">
                                <i class="fas fa-trash-alt" />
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
            </dg-panel>
        </main>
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
    import type { LocationInfo } from "@/types/api";
    import DgPanel from "@/components/DgPanel.vue";
    import { useAsyncState } from "@vueuse/core";
    import { computed, ref } from "vue";
    import { useI18n } from "vue-i18n";
    import { otherApi } from "@/api";

    enum ConfigType {
        LOCATION,
        GROUP,
        CLOCK
    }

    /* methods */
    const LOCAL = (key: string, type: string = "template") => `rule-config.${type}.${key}`;

    /* state */
    const { t } = useI18n();

    const { state: locationResult } = useAsyncState(
        async () =>
            otherApi.getLocationList({
                page: 1,
                size: 10
            }),
        null,
        { immediate: true }
    );

    const configType = ref(ConfigType.LOCATION);

    const LOCATION_KEYS = ["name", "address", "longitude", "latitude", "radius"] as const;

    type MetaKeyType = Exclude<typeof LOCATION_KEYS[number], "address">;

    const FORM_META: Record<MetaKeyType, any> = {
        name: {
            type: "text",
            label: LOCAL("location-keys.name"),
            defaultValue: ""
        },
        longitude: {
            type: "number",
            label: LOCAL("location-keys.longitude"),
            defaultValue: 0
        },
        latitude: {
            type: "number",
            label: LOCAL("location-keys.latitude"),
            defaultValue: 0
        },
        radius: {
            type: "number",
            label: LOCAL("location-keys.radius"),
            defaultValue: 0
        }
    };

    /* computed */
    const options = computed(() => [
        { label: t(LOCAL("location-management")), value: ConfigType.LOCATION },
        { label: t(LOCAL("group-management")), value: ConfigType.GROUP },
        { label: t(LOCAL("rule-management")), value: ConfigType.CLOCK }
    ]);

    const locations = computed(() => locationResult.value?.list);

    /* methods */
    const handleEdit = (row: LocationInfo) => {}

    const handleDelete = (row: LocationInfo) => {}

    const handleDisable = (row: LocationInfo) => {}
</script>

<style lang="sass" scoped></style>
