-- ==========================================
-- 数据库: diligence
-- 字符集: utf8mb4, 引擎: InnoDB
-- ==========================================

CREATE DATABASE IF NOT EXISTS `diligence`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `diligence`;

-- ----------------------------
-- 1. 部门表 (department)
-- ----------------------------
CREATE TABLE `department` (
    `dept_id`       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '部门ID',
    `dept_name`     VARCHAR(64)     NOT NULL COMMENT '部门名称',
    `parent_id`     BIGINT UNSIGNED          DEFAULT NULL COMMENT '父部门ID',
    `dept_leader_id` BIGINT UNSIGNED         DEFAULT NULL COMMENT '部门负责人ID (员工ID)',
    `status`        TINYINT(1)      NOT NULL DEFAULT 1 COMMENT '状态: 0-禁用,1-启用',
    `create_time`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`dept_id`),
    UNIQUE KEY `uk_dept_name` (`dept_name`),
    KEY `idx_parent_id` (`parent_id`),
    CONSTRAINT `fk_dept_parent` FOREIGN KEY (`parent_id`) REFERENCES `department` (`dept_id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='部门表';

-- ----------------------------
-- 2. 职位表 (position)
-- ----------------------------
CREATE TABLE `position` (
    `position_id`   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '职位ID',
    `position_name` VARCHAR(64)     NOT NULL COMMENT '职位名称',
    `dept_id`       BIGINT UNSIGNED NOT NULL COMMENT '所属部门ID',
    `status`        TINYINT(1)      NOT NULL DEFAULT 1 COMMENT '状态: 0-禁用,1-启用',
    `create_time`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`position_id`),
    UNIQUE KEY `uk_position_name` (`position_name`),
    KEY `idx_dept_id` (`dept_id`),
    CONSTRAINT `fk_position_dept` FOREIGN KEY (`dept_id`) REFERENCES `department` (`dept_id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='职位表';

-- ----------------------------
-- 3. 员工表 (employee)
-- ----------------------------
CREATE TABLE `employee` (
    `employee_id`    BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '员工ID',
    `emp_no`         VARCHAR(32)     NOT NULL COMMENT '工号',
    `password_hash`  VARCHAR(128)    NOT NULL COMMENT '密码哈希(BCrypt)',
    `name`           VARCHAR(32)     NOT NULL COMMENT '姓名',
    `gender`         TINYINT(1)      DEFAULT 1 COMMENT '性别: 0-女,1-男',
    `phone`          VARCHAR(11)              DEFAULT NULL COMMENT '手机号',
    `email`          VARCHAR(64)              DEFAULT NULL COMMENT '邮箱',
    `dept_id`        BIGINT UNSIGNED          DEFAULT NULL COMMENT '部门ID',
    `position_id`    BIGINT UNSIGNED          DEFAULT NULL COMMENT '职位ID',
    `role`           TINYINT(1)      NOT NULL DEFAULT 0 COMMENT '角色: 0-员工,1-部门主管,2-管理员,3-HR',
    `group_id`       BIGINT UNSIGNED          DEFAULT NULL COMMENT '考勤组ID',
    `status`         TINYINT(1)      NOT NULL DEFAULT 1 COMMENT '状态: 0-禁用,1-启用',
    `create_time`    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`employee_id`),
    UNIQUE KEY `uk_emp_no` (`emp_no`),
    KEY `idx_dept_id` (`dept_id`),
    KEY `idx_group_id` (`group_id`),
    CONSTRAINT `fk_employee_dept` FOREIGN KEY (`dept_id`) REFERENCES `department` (`dept_id`) ON DELETE SET NULL,
    CONSTRAINT `fk_employee_position` FOREIGN KEY (`position_id`) REFERENCES `position` (`position_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='员工表';

-- ----------------------------
-- 4. 考勤地点表 (location)
-- ----------------------------
CREATE TABLE `location` (
    `loc_id`       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '地点ID',
    `loc_name`     VARCHAR(128)    NOT NULL COMMENT '地点名称',
    `address`      VARCHAR(255)    NOT NULL COMMENT '详细地址',
    `longitude`    DECIMAL(10,7)   NOT NULL COMMENT '经度',
    `latitude`     DECIMAL(10,7)   NOT NULL COMMENT '纬度',
    `radius`       INT(11)         NOT NULL DEFAULT 100 COMMENT '有效半径(米)',
    `status`       TINYINT(1)      NOT NULL DEFAULT 1 COMMENT '状态: 0-禁用,1-启用',
    `create_time`  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`loc_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='考勤地点表';

-- ----------------------------
-- 5. 考勤规则表 (attendance_rule)
-- ----------------------------
CREATE TABLE `attendance_rule` (
    `rule_id`        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '规则ID',
    `rule_name`      VARCHAR(64)     NOT NULL COMMENT '规则名称',
    `rule_type`      TINYINT(1)      NOT NULL DEFAULT 0 COMMENT '规则类型: 0-多时段,1-总时长',
    `late_minutes`   INT(11)         NOT NULL DEFAULT 30 COMMENT '迟到阈值(分钟)',
    `early_minutes`  INT(11)         NOT NULL DEFAULT 30 COMMENT '早退阈值(分钟)',
    `status`         TINYINT(1)      NOT NULL DEFAULT 1 COMMENT '状态: 0-禁用,1-启用',
    `create_time`    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`rule_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='考勤规则表';

-- ----------------------------
-- 6. 多时段规则时段表 (rule_slot)
-- ----------------------------
CREATE TABLE `rule_slot` (
    `slot_id`      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '时段ID',
    `rule_id`      BIGINT UNSIGNED NOT NULL COMMENT '规则ID',
    `location_id`  BIGINT UNSIGNED NOT NULL COMMENT '打卡地点ID',
    `slot_name`    VARCHAR(64)     NOT NULL COMMENT '时段名称(如:上午上班)',
    `start_time`   TIME            NOT NULL COMMENT '开始时间',
    `end_time`     TIME            NOT NULL COMMENT '结束时间',
    `state`        TINYINT(1)      NOT NULL DEFAULT 1 COMMENT '状态: 0-禁用,1-启用',
    PRIMARY KEY (`slot_id`),
    KEY `idx_rule_id` (`rule_id`),
    KEY `idx_location_id` (`location_id`),
    CONSTRAINT `fk_ruleslot_rule` FOREIGN KEY (`rule_id`) REFERENCES `attendance_rule` (`rule_id`) ON DELETE CASCADE,
    CONSTRAINT `fk_ruleslot_location` FOREIGN KEY (`location_id`) REFERENCES `location` (`loc_id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='多时段规则时段表';

-- ----------------------------
-- 7. 总时长规则表 (rule_total)
-- ----------------------------
CREATE TABLE `rule_total` (
    `total_id`     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '总时长ID',
    `rule_id`      BIGINT UNSIGNED NOT NULL COMMENT '规则ID',
    `times`        INT(11)         NOT NULL COMMENT '要求总时长(分钟)',
    `core_hours`   TIME                     DEFAULT NULL COMMENT '核心时段开始时间',
    `state`        TINYINT(1)      NOT NULL DEFAULT 1 COMMENT '状态: 0-禁用,1-启用',
    PRIMARY KEY (`total_id`),
    UNIQUE KEY `uk_rule_id` (`rule_id`),
    CONSTRAINT `fk_ruletotal_rule` FOREIGN KEY (`rule_id`) REFERENCES `attendance_rule` (`rule_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='总时长规则表';

-- ----------------------------
-- 8. 考勤组表 (attendance_group)
-- ----------------------------
CREATE TABLE `attendance_group` (
    `group_id`     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '考勤组ID',
    `group_name`   VARCHAR(64)     NOT NULL COMMENT '考勤组名称',
    `rule_id`      BIGINT UNSIGNED NOT NULL COMMENT '考勤规则ID',
    `dept_id`      BIGINT UNSIGNED NOT NULL COMMENT '关联部门ID',
    `status`       TINYINT(1)      NOT NULL DEFAULT 1 COMMENT '状态: 0-禁用,1-启用',
    `create_time`  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`group_id`),
    UNIQUE KEY `uk_group_name` (`group_name`),
    KEY `idx_rule_id` (`rule_id`),
    KEY `idx_dept_id` (`dept_id`),
    CONSTRAINT `fk_group_rule` FOREIGN KEY (`rule_id`) REFERENCES `attendance_rule` (`rule_id`) ON DELETE RESTRICT,
    CONSTRAINT `fk_group_dept` FOREIGN KEY (`dept_id`) REFERENCES `department` (`dept_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='考勤组表';

-- ----------------------------
-- 9. 考勤组-地点 多对多中间表 (group_loc)
-- ----------------------------
CREATE TABLE `group_loc` (
    `group_id` BIGINT UNSIGNED NOT NULL COMMENT '考勤组ID',
    `loc_id`   BIGINT UNSIGNED NOT NULL COMMENT '地点ID',
    PRIMARY KEY (`group_id`, `loc_id`),
    CONSTRAINT `fk_grouploc_group` FOREIGN KEY (`group_id`) REFERENCES `attendance_group` (`group_id`) ON DELETE CASCADE,
    CONSTRAINT `fk_grouploc_location` FOREIGN KEY (`loc_id`) REFERENCES `location` (`loc_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='考勤组关联地点表';

-- 为 employee 添加外键约束到 attendance_group (注意：需要先建好 group 表)
ALTER TABLE `employee`
    ADD CONSTRAINT `fk_employee_group` FOREIGN KEY (`group_id`) REFERENCES `attendance_group` (`group_id`) ON DELETE SET NULL;

-- ----------------------------
-- 10. 打卡记录表 (clock_record)
-- ----------------------------
CREATE TABLE `clock_record` (
    `record_id`    BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '记录ID',
    `employee_id`  BIGINT UNSIGNED NOT NULL COMMENT '员工ID',
    `clock_date`   DATE            NOT NULL COMMENT '打卡日期',
    `clock_time`   DATETIME        NOT NULL COMMENT '打卡时间',
    `clock_type`   TINYINT(1)      NOT NULL COMMENT '打卡类型: 0-上班,1-下班',
    `longitude`    DECIMAL(10,7)            DEFAULT NULL COMMENT '经度',
    `latitude`     DECIMAL(10,7)            DEFAULT NULL COMMENT '纬度',
    `location`     VARCHAR(255)             DEFAULT NULL COMMENT '打卡地点名称或ID',
    `is_valid`     TINYINT(1)      NOT NULL DEFAULT 1 COMMENT '是否有效',
    `status`       TINYINT(1)      NOT NULL DEFAULT 0 COMMENT '状态: 0-正常,1-异常',
    `create_time`  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`record_id`),
    KEY `idx_employee_date` (`employee_id`, `clock_date`),
    CONSTRAINT `fk_clockrecord_employee` FOREIGN KEY (`employee_id`) REFERENCES `employee` (`employee_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='打卡记录表';

-- ----------------------------
-- 11. 考勤申请/审批表 (application)
-- ----------------------------
CREATE TABLE `application` (
    `app_id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '申请ID',
    `employee_id`    BIGINT UNSIGNED NOT NULL COMMENT '申请人ID',
    `app_type`       TINYINT(1)      NOT NULL COMMENT '申请类型: 0-请假,1-加班,2-外勤,3-补卡',
    `start_time`     DATETIME        NOT NULL COMMENT '开始时间',
    `end_time`       DATETIME        NOT NULL COMMENT '结束时间',
    `expired`        TINYINT(1)      NOT NULL DEFAULT 0 COMMENT '是否过期',
    `reason`         TEXT            NOT NULL COMMENT '事由',
    `attachment_url` VARCHAR(255)             DEFAULT NULL COMMENT '附件URL',
    `status`         TINYINT(1)      NOT NULL DEFAULT 0 COMMENT '状态: 0-待审批,1-已通过,2-已驳回,3-已撤销',
    `create_time`    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `details`        JSON                     DEFAULT NULL COMMENT '扩展详情(请假类型/加班补偿/外勤地点/补卡时段)',
    `reject_reason`  TEXT                     DEFAULT NULL COMMENT '驳回理由',
    PRIMARY KEY (`app_id`),
    KEY `idx_employee_id` (`employee_id`),
    KEY `idx_status` (`status`),
    CONSTRAINT `fk_application_employee` FOREIGN KEY (`employee_id`) REFERENCES `employee` (`employee_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='考勤申请表';

-- ----------------------------
-- 12. 工作时段记录表 (work_session) – 用于总时长考勤
-- ----------------------------
CREATE TABLE `work_session` (
    `session_id`   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '时段ID',
    `employee_id`  BIGINT UNSIGNED NOT NULL COMMENT '员工ID',
    `rule_id`      BIGINT UNSIGNED NOT NULL COMMENT '考勤规则ID',
    `start_time`   DATETIME        NOT NULL COMMENT '开始时间',
    `end_time`     DATETIME                 DEFAULT NULL COMMENT '结束时间',
    `clock_date`   DATE            NOT NULL COMMENT '日期',
    `status`       TINYINT(1)      NOT NULL DEFAULT 0 COMMENT '状态: 0-进行中,1-正常,2-缺勤,3-请假,4-异常',
    `total`        FLOAT(8,2)      NOT NULL DEFAULT 0 COMMENT '工作时长(分钟)',
    `is_valid`     TINYINT(1)      NOT NULL DEFAULT 1 COMMENT '是否有效',
    PRIMARY KEY (`session_id`),
    KEY `idx_employee_date` (`employee_id`, `clock_date`),
    CONSTRAINT `fk_worksession_employee` FOREIGN KEY (`employee_id`) REFERENCES `employee` (`employee_id`) ON DELETE CASCADE,
    CONSTRAINT `fk_worksession_rule` FOREIGN KEY (`rule_id`) REFERENCES `attendance_rule` (`rule_id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工作时段记录表';

-- ----------------------------
-- 13. 通知公告表 (notice)
-- ----------------------------
CREATE TABLE `notice` (
    `id`           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '公告ID',
    `title`        VARCHAR(255)    NOT NULL COMMENT '标题',
    `content`      TEXT            NOT NULL COMMENT '内容',
    `publish_time` DATE            NOT NULL COMMENT '发布日期',
    `status`       TINYINT(1)      NOT NULL DEFAULT 1 COMMENT '状态: 0-下架,1-上架',
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='通知公告表';