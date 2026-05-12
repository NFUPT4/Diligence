package org.nfupt4.diligence.service.impl;

import org.nfupt4.diligence.common.PageResult;
import org.nfupt4.diligence.controller.dto.request.ApprovalDTO;
import org.nfupt4.diligence.controller.dto.response.ApplicationVO;
import org.nfupt4.diligence.exception.BusinessException;
import org.nfupt4.diligence.repository.entry.Application;
import org.nfupt4.diligence.repository.entry.ApprovalRecord;
import org.nfupt4.diligence.repository.entry.Employee;
import org.nfupt4.diligence.repository.jpa.ApplicationRepository;
import org.nfupt4.diligence.repository.jpa.ApprovalRecordRepository;
import org.nfupt4.diligence.repository.jpa.EmployeeRepository;
import org.nfupt4.diligence.service.ApplicationService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class ApplicationServiceImpl implements ApplicationService {

    private static final Integer STATUS_PENDING = 0;
    private static final Integer STATUS_APPROVED = 2;
    private static final Integer STATUS_REJECTED = 3;
    private static final Integer RESULT_APPROVE = 0;
    private static final Integer RESULT_REJECT = 1;

    private final ApplicationRepository applicationRepository;
    private final ApprovalRecordRepository approvalRecordRepository;
    private final EmployeeRepository employeeRepository;

    @Override
    @Transactional
    public void approve(Long appId, Long approverId, ApprovalDTO dto) {
        Application application = applicationRepository.findById(appId)
                .orElseThrow(() -> new BusinessException(404, "申请不存在"));

        if (!STATUS_PENDING.equals(application.getStatus())) {
            throw new BusinessException(400, "申请状态不是待审批");
        }

        if (application.getCurrentApprover() == null || !application.getCurrentApprover().getEmployeeId().equals(approverId)) {
            throw new BusinessException(403, "无权限审批此申请");
        }

        Employee approver = employeeRepository.findById(approverId)
                .orElseThrow(() -> new BusinessException(404, "审批人不存在"));

        if (RESULT_APPROVE.equals(dto.getResult())) {
            application.setStatus(STATUS_APPROVED);
        } else if (RESULT_REJECT.equals(dto.getResult())) {
            if (dto.getComment() == null || dto.getComment().isBlank()) {
                throw new BusinessException(400, "驳回必须填写理由");
            }
            application.setStatus(STATUS_REJECTED);
        } else {
            throw new BusinessException(400, "无效的审批结果");
        }

        applicationRepository.save(application);

        List<ApprovalRecord> existingRecords = approvalRecordRepository.findByApplication_AppIdOrderByApprovalLevelAsc(appId);
        int nextLevel = existingRecords.size() + 1;

        ApprovalRecord record = new ApprovalRecord();
        record.setApplication(application);
        record.setApprover(approver);
        record.setApprovalLevel(nextLevel);
        record.setResult(dto.getResult());
        record.setComment(dto.getComment());
        record.setApprovalTime(LocalDateTime.now());

        approvalRecordRepository.save(record);

        log.info("申请审批完成: appId={}, approverId={}, result={}", appId, approverId, dto.getResult());
    }

    @Override
    public List<ApplicationVO> getPendingApprovals(Long approverId) {
        List<Application> applications = applicationRepository.findByCurrentApprover_EmployeeIdAndStatus(approverId, STATUS_PENDING);
        return applications.stream()
                .map(this::convertToVO)
                .collect(Collectors.toList());
    }

    @Override
    public PageResult<ApplicationVO> getPendingApprovals(Long approverId, Integer pageNum, Integer pageSize) {
        Pageable pageable = PageRequest.of(pageNum - 1, pageSize, Sort.by(Sort.Direction.DESC, "createTime"));
        Page<Application> page = applicationRepository.findByCurrentApprover_EmployeeIdAndStatus(approverId, STATUS_PENDING, pageable);

        List<ApplicationVO> records = page.getContent().stream()
                .map(this::convertToVO)
                .collect(Collectors.toList());

        return PageResult.of(records, page.getTotalElements(), pageNum, pageSize);
    }

    private ApplicationVO convertToVO(Application application) {
        return ApplicationVO.builder()
                .appId(application.getAppId())
                .employeeId(application.getEmployee().getEmployeeId())
                .empNo(application.getEmployee().getEmpNo())
                .name(application.getEmployee().getName())
                .appType(application.getAppType())
                .startTime(application.getStartTime())
                .endTime(application.getEndTime())
                .duration(application.getDuration())
                .reason(application.getReason())
                .attachmentUrl(application.getAttachmentUrl())
                .status(application.getStatus())
                .currentApprover(application.getCurrentApprover() != null ? application.getCurrentApprover().getEmployeeId() : null)
                .approverName(application.getCurrentApprover() != null ? application.getCurrentApprover().getName() : null)
                .createTime(application.getCreateTime())
                .updateTime(application.getUpdateTime())
                .build();
    }
}