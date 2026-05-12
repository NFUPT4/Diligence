package org.nfupt4.diligence.repository.jpa;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.nfupt4.diligence.repository.entry.ClockRecord;
import java.time.LocalDate;
import java.util.List;

public interface ClockRecordRepository extends JpaRepository<ClockRecord, Long> {

    List<ClockRecord> findByEmployee_EmployeeIdAndClockDate(Long employeeId, LocalDate clockDate);

    Page<ClockRecord> findByEmployee_EmployeeId(Long employeeId, Pageable pageable);

    List<ClockRecord> findByEmployee_EmployeeIdAndClockDateBetween(Long employeeId, LocalDate startDate, LocalDate endDate);

    @Query("SELECT c FROM ClockRecord c WHERE c.employee.department.deptId = :deptId AND c.clockDate BETWEEN :startDate AND :endDate")
    List<ClockRecord> findByDeptIdAndDateRange(@Param("deptId") Long deptId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT c FROM ClockRecord c WHERE c.employee.department.deptId = :deptId AND c.clockDate BETWEEN :startDate AND :endDate AND c.employee.name LIKE %:name%")
    List<ClockRecord> findByDeptIdAndDateRangeAndName(@Param("deptId") Long deptId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate, @Param("name") String name);

}