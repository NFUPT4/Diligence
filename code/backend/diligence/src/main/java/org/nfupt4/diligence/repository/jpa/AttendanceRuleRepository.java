package org.nfupt4.diligence.repository.jpa;


import org.nfupt4.diligence.repository.entry.AttendanceRule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AttendanceRuleRepository extends JpaRepository<AttendanceRule, Long> {

    Optional<AttendanceRule> findByRuleName(String ruleName);
}
