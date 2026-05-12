package org.nfupt4.diligence.repository.jpa;

import org.springframework.data.jpa.repository.JpaRepository;
import org.nfupt4.diligence.repository.entry.AttendanceRule;

public interface AttendanceRuleRepository extends JpaRepository<AttendanceRule, Long> {

}