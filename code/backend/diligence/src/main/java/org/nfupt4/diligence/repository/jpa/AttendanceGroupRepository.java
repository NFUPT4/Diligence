package org.nfupt4.diligence.repository.jpa;


import org.nfupt4.diligence.repository.entry.AttendanceGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface AttendanceGroupRepository extends JpaRepository<AttendanceGroup, Long> {

    @Query("SELECT e.attendanceGroup FROM Employee e WHERE e.employeeId = :employeeId")
    Optional<AttendanceGroup> findAttendanceGroupByEmployeeId(@Param("employeeId") Long employeeId);
}
