package org.nfupt4.diligence.repository.jpa;

import org.springframework.data.jpa.repository.JpaRepository;
import org.nfupt4.diligence.repository.entry.Department;
import java.util.List;

public interface DepartmentRepository extends JpaRepository<Department, Long> {

    List<Department> findByParentIsNull();

    List<Department> findByParent_DeptId(Long parentId);

    List<Department> findByParent_DeptIdAndStatus(Long parentId, Integer status);

}