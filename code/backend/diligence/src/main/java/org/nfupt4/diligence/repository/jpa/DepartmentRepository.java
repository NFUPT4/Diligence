package org.nfupt4.diligence.repository.jpa;


import org.nfupt4.diligence.repository.entry.Department;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DepartmentRepository extends JpaRepository<Department, Long> {

    Optional<Department> findByDeptName(String deptName);
}
