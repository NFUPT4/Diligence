package org.nfupt4.diligence.repository.jpa;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.nfupt4.diligence.repository.entry.Application;
import java.util.List;

public interface ApplicationRepository extends JpaRepository<Application, Long> {

    Page<Application> findByCurrentApprover_EmployeeIdAndStatus(Long approverId, Integer status, Pageable pageable);

    List<Application> findByCurrentApprover_EmployeeIdAndStatus(Long approverId, Integer status);

}