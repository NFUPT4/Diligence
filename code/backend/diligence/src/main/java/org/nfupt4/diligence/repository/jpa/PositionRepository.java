package org.nfupt4.diligence.repository.jpa;

import org.springframework.data.jpa.repository.JpaRepository;
import org.nfupt4.diligence.repository.entry.Position;
import java.util.List;

public interface PositionRepository extends JpaRepository<Position, Long> {

    List<Position> findByDeptId(Long deptId);

    List<Position> findByDeptIdAndStatus(Long deptId, Integer status);

}