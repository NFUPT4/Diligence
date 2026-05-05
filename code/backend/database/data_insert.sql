-- 先选中数据库
USE diligence;

-- 关闭外键检查（关键！解决 truncate 报错）
SET FOREIGN_KEY_CHECKS = 0;

-- 清空所有表数据
TRUNCATE TABLE department;
TRUNCATE TABLE position;
TRUNCATE TABLE attendance_rule;
TRUNCATE TABLE location;
TRUNCATE TABLE attendance_group;
TRUNCATE TABLE group_loc;
TRUNCATE TABLE employee;
TRUNCATE TABLE clock_record;
TRUNCATE TABLE application;
TRUNCATE TABLE approval_record;

-- 重新开启外键检查
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 插入初始数据
-- =====================================================
-- 1. 插入部门数据
INSERT INTO `department` (`dept_id`, `dept_name`, `parent_id`, `dept_leader_id`, `status`) VALUES
                                                                                               (1, '技术部', NULL, NULL, 1),
                                                                                               (2, '产品部', NULL, NULL, 1),
                                                                                               (3, '人事部', NULL, NULL, 1),
                                                                                               (4, '销售部', NULL, NULL, 1);

-- 2. 插入岗位数据
INSERT INTO `position` (`position_id`, `position_name`, `status`) VALUES
                                                                      (1, '普通员工', 1),
                                                                      (2, '部门主管', 1),
                                                                      (3, '技术总监', 1),
                                                                      (4, '产品经理', 1),
                                                                      (5, '人事专员', 1),
                                                                      (6, '销售经理', 1);

-- 3. 插入考勤规则数据
INSERT INTO `attendance_rule` (`rule_id`, `rule_name`, `rule_type`, `morning_start`, `morning_end`, `afternoon_start`, `afternoon_end`, `late_minutes`, `early_minutes`, `status`) VALUES
                                                                                                                                                                                       (1, '标准考勤规则', 0, '09:00:00', '12:00:00', '13:30:00', '18:00:00', 30, 30, 1),
                                                                                                                                                                                       (2, '弹性考勤规则', 1, NULL, NULL, NULL, NULL, 30, 30, 1);

-- 4. 插入打卡地点数据
INSERT INTO `location` (`loc_id`, `loc_name`, `address`, `longitude`, `latitude`, `radius`, `status`) VALUES
                                                                                                          (1, '总部办公楼', '北京市朝阳区XX路88号', 116.3971280, 39.9165270, 100, 1),
                                                                                                          (2, '研发中心', '北京市海淀区YY街99号', 116.3081460, 39.9833340, 100, 1),
                                                                                                          (3, '销售中心', '北京市朝阳区ZZ大厦12层', 116.4545450, 39.9250000, 100, 1);

-- 5. 插入考勤组数据
INSERT INTO `attendance_group` (`group_id`, `group_name`, `rule_id`, `dept_id`, `status`) VALUES
                                                                                              (1, '技术部考勤组', 1, 1, 1),
                                                                                              (2, '产品部考勤组', 1, 2, 1),
                                                                                              (3, '人事部考勤组', 1, 3, 1),
                                                                                              (4, '销售部考勤组', 2, 4, 1);

-- 6. 插入考勤组地点关联数据
INSERT INTO `group_loc` (`group_id`, `loc_id`) VALUES
                                                   (1, 1), (1, 2),
                                                   (2, 1),
                                                   (3, 1),
                                                   (4, 1), (4, 3);

-- 7. 插入员工数据
INSERT INTO `employee` (`employee_id`, `emp_no`, `password`, `name`, `gender`, `phone`, `email`, `dept_id`, `position_id`, `role`, `group_id`, `status`) VALUES
                                                                                                                                                             (1, 'EMP001', '123456', '张三', 1, '13800138001', 'zhangsan@company.com', 1, 1, 0, 1, 1),
                                                                                                                                                             (2, 'EMP002', '123456', '李四', 1, '13800138002', 'lisi@company.com', 1, 2, 1, 1, 1),
                                                                                                                                                             (3, 'EMP003', '123456', '王五', 0, '13800138003', 'wangwu@company.com', 2, 4, 1, 2, 1),
                                                                                                                                                             (4, 'EMP004', '123456', '赵六', 0, '13800138004', 'zhaoliu@company.com', 3, 5, 0, 3, 1),
                                                                                                                                                             (5, 'EMP005', '123456', '钱七', 1, '13800138005', 'qianqi@company.com', 4, 6, 1, 4, 1),
                                                                                                                                                             (6, 'ADMIN001', '123456', '管理员', 1, '13800138000', 'admin@company.com', 1, 3, 2, 1, 1);

-- 更新部门负责人
UPDATE `department` SET `dept_leader_id` = 2 WHERE `dept_id` = 1;
UPDATE `department` SET `dept_leader_id` = 3 WHERE `dept_id` = 2;
UPDATE `department` SET `dept_leader_id` = 4 WHERE `dept_id` = 3;
UPDATE `department` SET `dept_leader_id` = 5 WHERE `dept_id` = 4;

-- 8. 插入打卡记录
INSERT INTO `clock_record` (`employee_id`, `clock_date`, `clock_time`, `clock_type`, `longitude`, `latitude`, `location`, `is_valid`, `status`) VALUES
                                                                                                                                                    (1, '2024-12-01', '2024-12-01 08:55:00', 0, 116.3971280, 39.9165270, '北京市朝阳区XX路88号', 1, 0),
                                                                                                                                                    (1, '2024-12-01', '2024-12-01 18:05:00', 1, 116.3971280, 39.9165270, '北京市朝阳区XX路88号', 1, 0),
                                                                                                                                                    (1, '2024-12-02', '2024-12-02 09:25:00', 0, 116.3971280, 39.9165270, '北京市朝阳区XX路88号', 1, 1),
                                                                                                                                                    (1, '2024-12-02', '2024-12-02 18:10:00', 1, 116.3971280, 39.9165270, '北京市朝阳区XX路88号', 1, 0),
                                                                                                                                                    (1, '2024-12-03', '2024-12-03 08:58:00', 0, 116.3081460, 39.9833340, '北京市海淀区YY街99号', 1, 0),
                                                                                                                                                    (1, '2024-12-03', '2024-12-03 17:40:00', 1, 116.3081460, 39.9833340, '北京市海淀区YY街99号', 1, 1),
                                                                                                                                                    (1, '2024-12-04', '2024-12-04 08:50:00', 0, 116.3081460, 39.9833340, '北京市海淀区YY街99号', 1, 0),
                                                                                                                                                    (1, '2024-12-04', '2024-12-04 18:00:00', 1, 116.3081460, 39.9833340, '北京市海淀区YY街99号', 1, 0),
                                                                                                                                                    (1, '2024-12-05', '2024-12-05 08:52:00', 0, 116.3971280, 39.9165270, '北京市朝阳区XX路88号', 1, 0),
                                                                                                                                                    (1, '2024-12-05', '2024-12-05 18:03:00', 1, 116.3971280, 39.9165270, '北京市朝阳区XX路88号', 1, 0),
                                                                                                                                                    (1, '2024-12-08', '2024-12-08 08:48:00', 0, 116.3971280, 39.9165270, '北京市朝阳区XX路88号', 1, 0),
                                                                                                                                                    (1, '2024-12-08', '2024-12-08 17:55:00', 1, 116.3971280, 39.9165270, '北京市朝阳区XX路88号', 1, 0);

-- 9. 插入申请数据
INSERT INTO `application` (`app_id`, `employee_id`, `app_type`, `start_time`, `end_time`, `duration`, `reason`, `attachment_url`, `status`, `current_approver`, `create_time`) VALUES
                                                                                                                                                                                   (1, 1, 0, '2024-12-09 09:00:00', '2024-12-09 18:00:00', 8.0, '身体不适，请病假一天', NULL, 2, 2, '2024-12-08 10:30:00'),
                                                                                                                                                                                   (2, 1, 3, '2024-12-06 09:00:00', '2024-12-06 09:30:00', 0.5, '早上堵车忘记打卡', '/uploads/leave/20241206.jpg', 0, 2, '2024-12-06 10:00:00'),
                                                                                                                                                                                   (3, 1, 0, '2024-12-12 14:00:00', '2024-12-12 18:00:00', 4.0, '参加面试', NULL, 1, 2, '2024-12-10 09:15:00'),
                                                                                                                                                                                   (4, 2, 0, '2024-12-10 13:30:00', '2024-12-10 18:00:00', 4.5, '处理私事', NULL, 2, 6, '2024-12-09 14:00:00'),
                                                                                                                                                                                   (5, 3, 1, '2024-12-14 18:00:00', '2024-12-14 21:00:00', 3.0, '项目紧急加班', NULL, 2, 6, '2024-12-13 16:30:00');

-- 10. 插入审批记录
INSERT INTO `approval_record` (`app_id`, `approver_id`, `approval_level`, `result`, `comment`, `approval_time`) VALUES
                                                                                                                    (1, 2, 1, 0, '同意请假，注意休息', '2024-12-08 14:20:00'),
                                                                                                                    (4, 6, 1, 0, '同意', '2024-12-09 16:00:00'),
                                                                                                                    (5, 6, 1, 0, '批准加班，注意安全', '2024-12-13 17:30:00');