<!--
  - Copyright (c) 2026 NFUPT4. All rights reserved.
  - This source code is licensed under the CC BY-NC-SA
  - (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
  - This software is protected by copyright law. Reproduction, distribution, or use for commercial
  - purposes is prohibited without the organization's permission. If you have any questions or require
  - permission, please contact NFUPT4 https://gitee.com/nfupt4.
  -->

<template>
    <el-form-item
        :prop="prop"
        :rules="rules"
        :label="hiddenLabel"
        :required="requiredFlag"
        class="float-label-form-item">
        <div
            class="float-label-container"
            :class="{
                'is-focused': isFocused,
                'has-value': hasValue,
                'is-disabled': disabled,
                'is-error': hasError
            }">
            <el-input
                ref="inputRef"
                v-bind="mergedAttrs"
                :model-value="modelValue"
                :disabled="disabled"
                :readonly="readonly"
                :type="type"
                :placeholder="computedPlaceholder"
                @update:model-value="handleInput"
                @focus="handleFocus"
                @blur="handleBlur"
                @change="handleChange">
                <!-- 透传所有插槽 -->
                <template
                    v-for="(_, slotName) in $slots"
                    #[slotName]="slotData">
                    <slot
                        :name="slotName"
                        v-bind="slotData || {}" />
                </template>
            </el-input>
            <label class="float-label">
                {{ label }}
                <span
                    v-if="requiredFlag"
                    class="required-star"
                    >*</span
                >
            </label>
        </div>
    </el-form-item>
</template>

<script lang="ts" setup>
    /**
     * @file DgFloatInput.vue
     * @author edocsitahw
     * @version 1.1
     * @date 2026/04/13 19:31
     * @desc
     * @copyright CC BY-NC-SA
     * */
    import { ref, computed, useAttrs, watch, onMounted, nextTick } from "vue";
    import type { RuleItem } from "element-plus/es/components/form/src/types";

    /**
     * 带有浮动标签功能的输入框组件
     * 基于 Element Plus el-input 实现，保留其全部验证功能
     */

    // Props 定义
    interface Props {
        /** 绑定的值 (v-model) */
        modelValue: string | number | null | undefined;
        /** 标签文本 */
        label: string;
        /** 表单域字段名，用于 el-form-item 的 prop */
        prop?: string;
        /** 验证规则 */
        rules?: RuleItem | RuleItem[];
        /** 是否禁用 */
        disabled?: boolean;
        /** 是否只读 */
        readonly?: boolean;
        /** 输入框类型 (text/password/textarea 等) */
        type?: string;
        /** 自定义占位符（通常配合浮动标签可留空，但可覆盖） */
        placeholder?: string;
        /** 是否必须 (将自动从 rules 中检测，也可手动指定) */
        required?: boolean;
        /** 输入框尺寸 */
        size?: "large" | "default" | "small";
        /** 是否可清空 */
        clearable?: boolean;
        /** 最大长度 */
        maxlength?: number;
        /** 是否显示字数统计 */
        showWordLimit?: boolean;
    }

    const props = withDefaults(defineProps<Props>(), {
        modelValue: "",
        label: "",
        prop: "",
        rules: () => [],
        disabled: false,
        readonly: false,
        type: "text",
        placeholder: "",
        required: false,
        size: "default",
        clearable: false,
        maxlength: undefined,
        showWordLimit: false
    });

    // Emits 定义
    const emit = defineEmits<{
        /** 更新 modelValue 事件 */
        (e: "update:modelValue", value: string | number | null | undefined): void;
        /** 输入事件 */
        (e: "input", value: string | number | null | undefined): void;
        /** 变化事件 */
        (e: "change", value: string | number | null | undefined): void;
        /** 聚焦事件 */
        (e: "focus", event: FocusEvent): void;
        /** 失焦事件 */
        (e: "blur", event: FocusEvent): void;
    }>();

    // 实例引用
    const inputRef = ref<InstanceType<(typeof import("element-plus"))["ElInput"]>>();

    // 内部状态
    const isFocused = ref(false);
    const internalError = ref(false);

    // 获取透传属性 (用于 el-input)
    const attrs = useAttrs();

    // 合并 attrs 和显式 props，避免重复
    const mergedAttrs = computed(() => {
        const result = { ...attrs };
        // 移除已在 props 中显式处理的属性，避免重复绑定
        delete result.modelValue;
        delete result.disabled;
        delete result.readonly;
        delete result.type;
        delete result.placeholder;
        delete result.size;
        delete result.clearable;
        delete result.maxlength;
        delete result.showWordLimit;

        // 添加显式设置的属性
        if (props.disabled !== undefined) result.disabled = props.disabled;
        if (props.readonly !== undefined) result.readonly = props.readonly;
        if (props.type) result.type = props.type;
        if (props.size) result.size = props.size;
        if (props.clearable !== undefined) result.clearable = props.clearable;
        if (props.maxlength !== undefined) result.maxlength = props.maxlength;
        if (props.showWordLimit !== undefined) result.showWordLimit = props.showWordLimit;

        return result;
    });

    // 计算是否包含值 (用于控制标签浮动)
    const hasValue = computed(() => {
        const val = props.modelValue;
        return val !== null && val !== undefined && val !== "";
    });

    // 计算是否处于错误状态 (监听外部验证错误)
    // 通过监听 el-form-item 的错误状态类来更新内部标记
    watch(
        () => {
            // 获取父级 el-form-item 的错误状态
            const formItemEl = document.querySelector(".float-label-form-item");
            return formItemEl?.classList.contains("is-error") || false;
        },
        isErr => {
            internalError.value = isErr;
        },
        { immediate: true, flush: "post" }
    );

    // 组件内部错误状态整合
    const hasError = computed(() => internalError.value);

    // 计算 required 标志 (优先使用 props.required，否则检测 rules 中是否有 required 规则)
    const requiredFlag = computed(() => {
        if (props.required) return true;
        if (!props.rules) return false;
        const rules = Array.isArray(props.rules) ? props.rules : [props.rules];
        return rules.some(rule => rule.required === true);
    });

    // 隐藏 el-form-item 的原生 label (使用空字符串并配合 css 隐藏)
    const hiddenLabel = " ";

    // 计算占位符：如果未设置 placeholder 且未聚焦且有值时不显示占位符，但为了体验，在有浮动标签的情况下一般不显示额外 placeholder
    // 如果显式设置了 placeholder 则使用，否则使用空字符串（避免与浮动标签重叠）
    const computedPlaceholder = computed(() => {
        if (props.placeholder !== undefined && props.placeholder !== "") {
            return props.placeholder;
        }
        // 当未聚焦且无值时，不显示占位符，因为浮动标签已起到提示作用
        return "";
    });

    // 事件处理
    const handleInput = (value: string | number | null | undefined) => {
        emit("update:modelValue", value);
        emit("input", value);
    };

    const handleFocus = (event: FocusEvent) => {
        isFocused.value = true;
        emit("focus", event);
    };

    const handleBlur = (event: FocusEvent) => {
        isFocused.value = false;
        emit("blur", event);
    };

    const handleChange = (value: string | number | null | undefined) => {
        emit("change", value);
    };

    // 暴露给父组件的实例方法 (用于表单验证、手动聚焦等)
    defineExpose({
        /** 聚焦输入框 */
        focus: () => {
            inputRef.value?.focus();
        },
        /** 失焦输入框 */
        blur: () => {
            inputRef.value?.blur();
        },
        /** 获取原生 input 元素 */
        getInput: () => {
            return inputRef.value?.$el?.querySelector("input") || inputRef.value?.$el?.querySelector("textarea");
        },
        /** 手动触发验证 (需配合 el-form 使用) */
        validate: () => {
            // 通过 el-form-item 的验证方法需要获取父级 form-item 实例
            const formItem = inputRef.value?.$el?.closest(".el-form-item");
            if (formItem && (formItem as any).validate) {
                return (formItem as any).validate();
            }
            return Promise.resolve({ valid: true });
        },
        /** 清空验证 */
        clearValidate: () => {
            const formItem = inputRef.value?.$el?.closest(".el-form-item");
            if (formItem && (formItem as any).clearValidate) {
                (formItem as any).clearValidate();
            }
        }
    });

    // 监听 modelValue 变化，确保初始状态正确
    watch(
        () => props.modelValue,
        () => {
            // 值变化时，如果之前处于错误状态，可能触发重新验证，但这里不需要额外处理
        }
    );

    // 监听 disabled 变化，如果禁用则移除聚焦状态样式
    watch(
        () => props.disabled,
        newVal => {
            if (newVal) {
                isFocused.value = false;
            }
        }
    );

    // 组件挂载后，如果初始有值，确保浮动标签处于正确位置
    onMounted(() => {
        nextTick(() => {
            if (hasValue.value) {
                // 确保样式正确
            }
        });
    });
</script>

<style lang="sass" scoped>
    // 浮动标签样式设计 (遵循 Material Design 风格)

    .float-label-form-item
        // 隐藏原生的 el-form-item__label，因为我们要使用自定义浮动标签
        :deep(.el-form-item__label)
            display: none !important
            width: 0 !important
            margin: 0 !important
            padding: 0 !important
            opacity: 0
            pointer-events: none


        // 调整 el-form-item 内容区域，去除默认的左边距等
        :deep(.el-form-item__content)
            margin-left: 0 !important
            display: block


        // 错误提示样式优化
        :deep(.el-form-item__error)
            position: relative
            top: 2px
            font-size: 12px
            line-height: 1.2
            padding-top: 4px



    .float-label-container
        position: relative
        width: 100%
        transition: all 0.2s ease

        // 针对不同尺寸调整内边距，确保浮动标签位置正确
        :deep(.el-input)
            width: 100%

            .el-input__wrapper
                transition: padding-top 0.2s ease, padding-bottom 0.2s ease
                // 默认预留足够的顶部空间，让标签有位置上移
                padding-top: 16px
                padding-bottom: 4px


            // 普通输入框内部的 input 样式调整
            .el-input__inner
                height: 28px
                line-height: 28px
                font-size: 14px
                padding: 0


            // 文本域特殊处理
            &.el-textarea
                .el-textarea__inner
                    padding-top: 22px
                    padding-bottom: 8px
                    min-height: 80px
                    resize: vertical



            // 清空按钮和前缀/后缀图标位置微调
            .el-input__prefix,
            .el-input__suffix
                top: 50%
                transform: translateY(-50%)


            // 当有前缀图标时，调整浮动标签的左侧位置
            &.el-input--prefix
                .el-input__wrapper
                    padding-left: 30px




        // 浮动标签样式
        .float-label
            position: absolute
            left: 12px
            top: 50%
            transform: translateY(-50%)
            transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1)
            pointer-events: none
            font-size: 14px
            color: var(--el-text-color-placeholder, #8c8c8c)
            background-color: transparent
            transform-origin: left top
            z-index: 1
            white-space: nowrap
            max-width: calc(100% - 24px)
            overflow: hidden
            text-overflow: ellipsis

            .required-star
                color: var(--el-color-danger, #f56c6c)
                margin-left: 2px



        // 聚焦 或 有值 时的标签状态
        &.is-focused .float-label,
        &.has-value .float-label
            top: 0
            transform: translateY(-50%) scale(0.85)
            font-size: 12px
            color: var(--el-color-primary, #409eff)
            background-color: transparent


        // 错误状态下的标签颜色
        &.is-error .float-label
            color: var(--el-color-danger, #f56c6c)


        // 禁用状态样式
        &.is-disabled
            .float-label
                color: var(--el-text-color-disabled, #c0c4cc)
                cursor: not-allowed


            :deep(.el-input__wrapper)
                background-color: var(--el-fill-color-light, #f5f7fa)
                cursor: not-allowed



        // 聚焦时高亮边框效果 (保持 el-input 原生样式)
        &.is-focused
            :deep(.el-input__wrapper)
                box-shadow: 0 0 0 1px var(--el-color-primary, #409eff) inset
                border-color: var(--el-color-primary, #409eff)



        // 错误状态边框效果
        &.is-error
            :deep(.el-input__wrapper)
                box-shadow: 0 0 0 1px var(--el-color-danger, #f56c6c) inset
                border-color: var(--el-color-danger, #f56c6c)



        // 针对大尺寸的微调
        &.size-large
            :deep(.el-input__wrapper)
                padding-top: 18px
                padding-bottom: 6px

            .float-label
                font-size: 16px
                left: 14px

            &.is-focused .float-label,
            &.has-value .float-label
                font-size: 14px



        // 针对小尺寸的微调
        &.size-small
            :deep(.el-input__wrapper)
                padding-top: 12px
                padding-bottom: 2px

            .float-label
                font-size: 12px
                left: 10px

            &.is-focused .float-label,
            &.has-value .float-label
                font-size: 11px




    // 文本域情况下的浮动标签位置调整
    .float-label-container:has(.el-textarea)
        .float-label
            top: 20px
            transform: translateY(0)

        &.is-focused .float-label,
        &.has-value .float-label
            top: 8px
            transform: scale(0.85)



    // 确保当输入框有前缀或后缀图标时，标签不会覆盖图标
    .float-label-container:has(.el-input--prefix)
        .float-label
            left: 32px
</style>
