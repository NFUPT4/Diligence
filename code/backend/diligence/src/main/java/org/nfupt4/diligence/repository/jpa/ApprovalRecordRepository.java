package org.nfupt4.diligence.repository.jpa;

import org.springframework.data.jpa.repository.JpaRepository;
import org.nfupt4.diligence.repository.entry.ApprovalRecord;
import java.util.List;

public interface ApprovalRecordRepository extends JpaRepository<ApprovalRecord, Long> {

    List<ApprovalRecord> findByApplication_AppIdOrderByApprovalLevelAsc(Long appId);

}