// Copyright (c) 2026 NFUPT4. All rights reserved.
// This source code is licensed under the CC BY-NC-SA
// (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
// This software is protected by copyright law. Reproduction, distribution, or use for commercial
// purposes is prohibited without the organization's permission. If you have any questions or require
// permission, please contact NFUPT4 https://gitee.com/nfupt4.

package org.nfupt4.diligence.repository.jpa;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.nfupt4.diligence.repository.entry.ClockRecord;
import org.nfupt4.diligence.repository.entry.Employee;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ClockRecordRepository extends JpaRepository<ClockRecord, Long> {

    List<ClockRecord> findByEmployeeAndClockDateBetween(Employee employee, LocalDate startDate, LocalDate endDate);

    List<ClockRecord> findByEmployeeAndClockDateBetweenAndIsValid(Employee employee, LocalDate startDate, LocalDate endDate, Integer isValid);

    long countDistinctClockDateByEmployeeAndClockDateBetweenAndIsValid(Employee employee, LocalDate startDate, LocalDate endDate, Integer isValid);

    @Query(value = "SELECT COALESCE(AVG(r.attendance_rate), 0) FROM " +
                   "(SELECT COUNT(DISTINCT cr.clock_date) * 100.0 / :totalWorkDays AS attendance_rate " +
                   " FROM clock_record cr " +
                   " JOIN employee e ON cr.employee_id = e.employee_id " +
                   " WHERE e.dept_id = :deptId " +
                   " AND cr.clock_date BETWEEN :startDate AND :endDate " +
                   " AND cr.is_valid = 1 " +
                   " GROUP BY cr.employee_id) AS r", nativeQuery = true)
    Optional<BigDecimal> calculateDeptAttendanceRate(
            @Param("deptId") Long deptId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("totalWorkDays") int totalWorkDays);

    List<ClockRecord> findByEmployee_EmployeeIdAndClockDate(Long employeeId, LocalDate clockDate);

    @Query("SELECT cr FROM ClockRecord cr WHERE cr.employee.employeeId = :employeeId " +
            "AND cr.clockDate = :clockDate AND cr.clockType = :clockType ORDER BY cr.clockTime ASC")
    List<ClockRecord> findByEmployeeIdAndClockDateAndClockType(
            @Param("employeeId") Long employeeId,
            @Param("clockDate") LocalDate clockDate,
            @Param("clockType") Integer clockType);

}