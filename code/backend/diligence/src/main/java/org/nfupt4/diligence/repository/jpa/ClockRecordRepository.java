// Copyright (c) 2026 NFUPT4. All rights reserved.
// This source code is licensed under the CC BY-NC-SA
// (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
// This software is protected by copyright law. Reproduction, distribution, or use for commercial
// purposes is prohibited without the organization's permission. If you have any questions or require
// permission, please contact NFUPT4 https://gitee.com/nfupt4.

package org.nfupt4.diligence.repository.jpa;

import org.springframework.data.jpa.repository.JpaRepository;
import org.nfupt4.diligence.repository.entry.ClockRecord;
import org.nfupt4.diligence.repository.entry.Employee;
import java.time.LocalDate;
import java.util.List;

public interface ClockRecordRepository extends JpaRepository<ClockRecord, Long> {

    List<ClockRecord> findByEmployeeAndClockDateBetween(Employee employee, LocalDate startDate, LocalDate endDate);

    List<ClockRecord> findByEmployeeAndClockDateBetweenAndIsValid(Employee employee, LocalDate startDate, LocalDate endDate, Integer isValid);

    long countDistinctClockDateByEmployeeAndClockDateBetweenAndIsValid(Employee employee, LocalDate startDate, LocalDate endDate, Integer isValid);
}