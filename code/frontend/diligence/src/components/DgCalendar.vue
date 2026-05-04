<!--
  - Copyright (c) 2026 NFUPT4. All rights reserved.
  - This source code is licensed under the CC BY-NC-SA
  - (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
  - This software is protected by copyright law. Reproduction, distribution, or use for commercial
  - purposes is prohibited without the organization's permission. If you have any questions or require
  - permission, please contact NFUPT4 https://gitee.com/nfupt4.
  -->

<template>
    <dg-panel class="dg-calendar dc">
        <template #title>
            <h3 class="dc-title"><i class="fas fa-calendar-alt" />{{ title }}</h3>
        </template>

        <template #badge>
            <div class="dc-nav">
                <button @click="prevMonth"><i class="fas fa-chevron-left" /></button>
                <span style="font-weight: 500">{{ time }}</span>
                <button @click="nextMonth"><i class="fas fa-chevron-right" /></button>
            </div>
        </template>

        <div class="dc-body">
            <div class="dc-body-week">
                <span v-for="k of ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']">{{ $t(`common.week.${k}`) }}</span>
            </div>

            <div class="dc-body-days">
                <div
                    v-for="i in 35"
                    :key="i"
                    :class="
                        typeof cellClass === 'string'
                            ? ['dc-body-days-cell', cellClass]
                            : ['dc-body-days-cell', ...cellClass(i, getData(i))]
                    "
                    @click="handleClick(i)">
                    <slot
                        name="cell"
                        v-bind="getData(i)" />
                </div>
            </div>

            <div class="dc-footer">
                <slot name="footer" />
            </div>
        </div>
    </dg-panel>
</template>

<script lang="ts" setup>
    /**
     * @file DgCalendar.vue
     * @author edocsitahw
     * @version 1.1
     * @date 2026/04/29 21:41
     * @desc 日历组件
     * @copyright CC BY-NC-SA
     * */
    import { computed, type PropType, reactive, watchEffect } from "vue";
    import DgPanel from "@/components/DgPanel.vue";

    interface DgCalendarModel {
        year: number;
        month: number;
        day: number;
        date: Date;
    }

    /* props */

    const props = defineProps({
        title: {
            type: String,
            required: true
        },
        processTime: {
            type: Function as PropType<(value: DgCalendarModel) => string>,
            default: (value: DgCalendarModel) => `${value.year}-${value.month + 1}`
        },
        cellClass: {
            type: Function as unknown as PropType<
                ((index: number, data: { data: DgCalendarModel & { inWeek: number } } | {}) => string[]) | string
            >,
            default: ""
        }
    });

    /* v-model */
    const model = defineModel<DgCalendarModel>({
        type: Object as PropType<DgCalendarModel>,
        default: () => {
            const now = reactive(new Date());

            return {
                year: now.getFullYear(),
                month: now.getMonth() + 1,
                day: now.getDate(),
                date: now
            };
        }
    });

    /* state */
    const currentDate = reactive<DgCalendarModel>(
        model.value ??
            (() => {
                const now = reactive(new Date());

                return {
                    year: now.getFullYear(),
                    month: now.getMonth(),
                    day: now.getDate(),
                    date: now
                };
            })()
    );

    /* computed */
    const firstDay = computed(() => new Date(currentDate.year, currentDate.month, 1));

    const daysInMonth = computed(() => new Date(currentDate.year, currentDate.month + 1, 0).getDate());

    const time = computed(() => props.processTime(currentDate));

    /* methods */
    const prevMonth = () => {
        if (currentDate.month === 0) {
            currentDate.year--;
            currentDate.month = 11;
        } else currentDate.month--;
    };

    const nextMonth = () => {
        if (currentDate.month === 11) {
            currentDate.month = 0;
            currentDate.year++;
        } else currentDate.month++;
    };

    const getData = (index: number): { data: DgCalendarModel & { inWeek: number } } | {} => {
        const gap = (firstDay.value.getDay() + 6) % 7; // 改周一为0，周日为6，同时这也是偏移值

        // 确保在月范围内
        if (index > gap && index < gap + daysInMonth.value)
            return {
                data: {
                    year: currentDate.year,
                    month: currentDate.month + 1,
                    day: index - gap,
                    inWeek: ((index - 1) % 7) + 1,
                    date: new Date(currentDate.year, currentDate.month, index - gap, 0, 0, 0)
                }
            };

        return {};
    };

    const handleClick = (index: number) => {
        const data = getData(index);

        if ("data" in data) {
            currentDate.year = data.data.year;
            currentDate.month = data.data.month - 1;
            currentDate.day = data.data.day;
            currentDate.date = data.data.date;
        }
    };

    /* watch */
    watchEffect(() => {
        if (model.value) {
            model.value.year = currentDate.year;
            model.value.month = currentDate.month;
            model.value.day = currentDate.day;
            model.value.date = currentDate.date;
        } else model.value = currentDate;
    });
</script>

<style lang="sass" scoped>

    .dc
        background: white
        border-radius: 32px
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.02)
        border: 1px solid #ecfdf5
        overflow: hidden
        transition: all 0.2s

        &-nav button
            background: none
            border: none
            font-size: 1.2rem
            margin: 0 8px
            cursor: pointer
            color: #2d6a4f

        &-body
            padding: 20px 24px 24px

            &-week
                display: grid
                grid-template-columns: repeat(7, 1fr)
                text-align: center
                font-weight: 600
                font-size: 0.8rem
                margin-bottom: 8px
                color: #5b6e8c

            &-days
                display: grid
                grid-template-columns: repeat(7, 1fr)
                gap: 6px

                &-cell
                    aspect-ratio: 1 / 1
                    display: flex
                    flex-direction: column
                    align-items: center
                    justify-content: center
                    border-radius: 20px
                    font-size: 0.85rem
                    font-weight: 500
                    background: #f9fafb
                    transition: 0.1s
                    cursor: pointer
</style>
