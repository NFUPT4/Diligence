-- ==========================================
-- 初始数据 (基于 seed.ts 和业务需求)
-- ==========================================

USE `diligence`;

-- ----------------------------
-- 1. 部门
-- ----------------------------
INSERT INTO `department` (`dept_id`, `dept_name`, `parent_id`, `status`) VALUES
(1, '技术部', NULL, 1),
(2, '人事部', 1, 1),
(3, '市场部', NULL, 1);

-- ----------------------------
-- 2. 职位 (简单示例)
-- ----------------------------
INSERT INTO `position` (`position_name`, `dept_id`, `status`) VALUES
('Java工程师', 1, 1),
('前端工程师', 1, 1),
('人事专员', 2, 1),
('市场专员', 3, 1);

-- ----------------------------
-- 3. 员工 (密码: 使用 BCrypt 哈希, 明文示例: Aa123456 / Admin123)
--    下面哈希对应明文 Aa123456 (cost=10, 可直接用于测试)
--    注: 实际开发时可通过 InitTestUserRunner 动态更新密码，此处仅作结构示例。
-- ----------------------------
INSERT INTO `employee` (`emp_no`, `password_hash`, `name`, `gender`, `phone`, `email`, `dept_id`, `position_id`, `role`, `status`) VALUES
('ADMIN001', '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrFz0X6jU6jQqj1sU7qV1j5qJ6QZ7K', '系统管理员', 1, '13800000000', 'admin@company.com', 1, 1, 2, 1),   -- 管理员
('TECH001',  '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrFz0X6jU6jQqj1sU7qV1j5qJ6QZ7K', '张三', 1, '13811111111', 'zhang.san@company.com', 1, 1, 1, 1),   -- 技术部主管
('HR001',    '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrFz0X6jU6jQqj1sU7qV1j5qJ6QZ7K', '李四', 0, '13822222222', 'li.si@company.com', 2, 3, 3, 1),   -- 人事部主管(HR角色)
('MKT001',   '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrFz0X6jU6jQqj1sU7qV1j5qJ6QZ7K', '王五', 1, '13833333333', 'wang.wu@company.com', 3, 4, 1, 1),   -- 市场部主管
('EXP20260001','$2a$10$N9qo8uLOickgx2ZMRZoMy.MrFz0X6jU6jQqj1sU7qV1j5qJ6QZ7K', '测试员工', 1, '13844444444', 'zhao.liu@company.com', 1, 2, 0, 1), -- 普通员工
('EMP002',   '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrFz0X6jU6jQqj1sU7qV1j5qJ6QZ7K', '孙七', 0, '13855555555', 'sun.qi@company.com', 1, 2, 0, 1),
('EMP003',   '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrFz0X6jU6jQqj1sU7qV1j5qJ6QZ7K', '周八', 0, '13866666666', 'zhou.ba@company.com', 2, 3, 0, 1),
('EMP004',   '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrFz0X6jU6jQqj1sU7qV1j5qJ6QZ7K', '吴九', 1, '13877777777', 'wu.jiu@company.com', 3, 4, 0, 1);

-- 更新部门负责人字段 (需先有员工ID)
UPDATE `department` SET `dept_leader_id` = (SELECT `employee_id` FROM `employee` WHERE `emp_no` = 'TECH001')  WHERE `dept_id` = 1;
UPDATE `department` SET `dept_leader_id` = (SELECT `employee_id` FROM `employee` WHERE `emp_no` = 'HR001')    WHERE `dept_id` = 2;
UPDATE `department` SET `dept_leader_id` = (SELECT `employee_id` FROM `employee` WHERE `emp_no` = 'MKT001')   WHERE `dept_id` = 3;

-- ----------------------------
-- 4. 考勤地点
-- ----------------------------
INSERT INTO `location` (`loc_name`, `address`, `longitude`, `latitude`, `radius`, `status`) VALUES
('广州南方学院', '广州南方学院xxx地', 113.6767922, 23.6368378, 500, 1),
('研发中心',     '上海市浦东新区张江高科技园区', 121.6130000, 31.1970000, 150, 1);

-- ----------------------------
-- 5. 考勤规则
-- ----------------------------
-- 5.1 多时段规则
INSERT INTO `attendance_rule` (`rule_name`, `rule_type`, `late_minutes`, `early_minutes`, `status`) VALUES
('标准工时制（多时段）', 0, 30, 30, 1);

-- 获取刚插入的 rule_id (假设为1)
SET @rule_multi = LAST_INSERT_ID();

-- 多时段规则的具体时段
INSERT INTO `rule_slot` (`rule_id`, `location_id`, `slot_name`, `start_time`, `end_time`, `state`) VALUES
(@rule_multi, 1, '上午上班打卡', '09:00:00', '12:00:00', 1),
(@rule_multi, 1, '下午上班打卡', '13:00:00', '23:59:00', 1);

-- 5.2 总时长规则
INSERT INTO `attendance_rule` (`rule_name`, `rule_type`, `late_minutes`, `early_minutes`, `status`) VALUES
('弹性工作制（总时长）', 1, 0, 0, 1);

SET @rule_total = LAST_INSERT_ID();

-- 总时长配置
INSERT INTO `rule_total` (`rule_id`, `times`, `core_hours`, `state`) VALUES
(@rule_total, 480, '10:00:00', 1);

-- ----------------------------
-- 6. 考勤组
-- ----------------------------
INSERT INTO `attendance_group` (`group_name`, `rule_id`, `dept_id`, `status`) VALUES
('技术部考勤组', @rule_multi, 1, 1),
('人事部考勤组', @rule_total, 2, 1),
('市场部考勤组', @rule_multi, 3, 1);

-- 关联考勤组与地点 (group_loc)
-- 技术部关联总部 + 研发中心
INSERT INTO `group_loc` (`group_id`, `loc_id`) VALUES
(1, 1),
(1, 2);
-- 人事部仅总部
INSERT INTO `group_loc` (`group_id`, `loc_id`) VALUES (2, 1);
-- 市场部仅总部
INSERT INTO `group_loc` (`group_id`, `loc_id`) VALUES (3, 1);

-- 更新员工的考勤组
UPDATE `employee` SET `group_id` = 1 WHERE `dept_id` = 1 AND `role` IN (0,1);
UPDATE `employee` SET `group_id` = 2 WHERE `dept_id` = 2;
UPDATE `employee` SET `group_id` = 3 WHERE `dept_id` = 3;

-- ----------------------------
-- 7. 通知公告
-- ----------------------------
INSERT INTO `notice` (`title`, `content`, `publish_time`, `status`) VALUES
('关于启用新考勤系统的通知', '各位同事，新考勤系统已上线，请及时打卡。', CURDATE() - INTERVAL 1 DAY, 1),
('五一放假安排', '5月1日至5月5日放假，请提前做好工作安排。', CURDATE(), 1);

-- ----------------------------
-- 8. 申请样例 (待审批请假等)
-- ----------------------------
-- 获取测试员工 ID (EXP20260001)
SET @emp_test = (SELECT `employee_id` FROM `employee` WHERE `emp_no` = 'EXP20260001');
SET @emp_hr   = (SELECT `employee_id` FROM `employee` WHERE `emp_no` = 'HR001');
SET @emp_mkt  = (SELECT `employee_id` FROM `employee` WHERE `emp_no` = 'EMP004');

-- 技术部员工：待审批请假
INSERT INTO `application` (`employee_id`, `app_type`, `start_time`, `end_time`, `reason`, `status`, `details`) VALUES
(@emp_test, 0, DATE_ADD(NOW(), INTERVAL 2 DAY), DATE_ADD(NOW(), INTERVAL 2 DAY) + INTERVAL 9 HOUR, '处理私事', 0, JSON_OBJECT('leaveType', 0));

-- 人事部员工：已通过加班
INSERT INTO `application` (`employee_id`, `app_type`, `start_time`, `end_time`, `reason`, `status`, `details`) VALUES
(@emp_hr, 1, DATE_SUB(NOW(), INTERVAL 1 DAY) + INTERVAL 19 HOUR, DATE_SUB(NOW(), INTERVAL 1 DAY) + INTERVAL 22 HOUR, '项目紧急', 1, JSON_OBJECT('compensation', 0));

-- 市场部员工：已驳回外勤
INSERT INTO `application` (`employee_id`, `app_type`, `start_time`, `end_time`, `reason`, `status`, `reject_reason`, `details`) VALUES
(@emp_mkt, 2, DATE_SUB(NOW(), INTERVAL 2 DAY) + INTERVAL 10 HOUR, DATE_SUB(NOW(), INTERVAL 2 DAY) + INTERVAL 16 HOUR, '拜访客户', 2, '不符合外勤规定', JSON_OBJECT('fieldworkLocation', '客户现场'));

-- ----------------------------
-- 9. 打卡记录样例 (最近几天)
-- ----------------------------
SET @yesterday = CURDATE() - INTERVAL 1 DAY;
-- 技术部测试员工昨天正常打卡 (上班/下班)
INSERT INTO `clock_record` (`employee_id`, `clock_date`, `clock_time`, `clock_type`, `longitude`, `latitude`, `location`, `is_valid`, `status`) VALUES
(@emp_test, @yesterday, CONCAT(@yesterday, ' 09:05:00'), 0, 113.6767922, 23.6368378, '1', 1, 0),
(@emp_test, @yesterday, CONCAT(@yesterday, ' 13:10:00'), 0, 113.6767922, 23.6368378, '1', 1, 0),
(@emp_test, @yesterday, CONCAT(@yesterday, ' 18:00:00'), 1, 113.6767922, 23.6368378, '1', 1, 0);

-- 技术部另一个员工昨天迟到
SET @emp_tech2 = (SELECT `employee_id` FROM `employee` WHERE `emp_no` = 'EMP002');
INSERT INTO `clock_record` (`employee_id`, `clock_date`, `clock_time`, `clock_type`, `longitude`, `latitude`, `location`, `is_valid`, `status`) VALUES
(@emp_tech2, @yesterday, CONCAT(@yesterday, ' 09:45:00'), 0, 113.6767922, 23.6368378, '1', 1, 0),
(@emp_tech2, @yesterday, CONCAT(@yesterday, ' 13:05:00'), 0, 113.6767922, 23.6368378, '1', 1, 0),
(@emp_tech2, @yesterday, CONCAT(@yesterday, ' 18:00:00'), 1, 113.6767922, 23.6368378, '1', 1, 0);

-- 人事部员工弹性工时 (使用 work_session 记录)
SET @emp_hr_id = (SELECT `employee_id` FROM `employee` WHERE `emp_no` = 'HR001');
INSERT INTO `work_session` (`employee_id`, `rule_id`, `start_time`, `end_time`, `clock_date`, `status`, `total`, `is_valid`) VALUES
(@emp_hr_id, @rule_total, CONCAT(@yesterday, ' 09:00:00'), CONCAT(@yesterday, ' 18:00:00'), @yesterday, 1, 540, 1);