package org.nfupt4.diligence.service;

import org.nfupt4.diligence.common.PageResult;
import org.nfupt4.diligence.controller.dto.request.ApprovalDTO;
import org.nfupt4.diligence.controller.dto.response.ApplicationVO;
import java.util.List;

public interface ApplicationService {

    void approve(Long appId, Long approverId, ApprovalDTO dto);

    List<ApplicationVO> getPendingApprovals(Long approverId);

    PageResult<ApplicationVO> getPendingApprovals(Long approverId, Integer pageNum, Integer pageSize);

}