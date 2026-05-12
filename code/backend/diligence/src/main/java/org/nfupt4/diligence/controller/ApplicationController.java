package org.nfupt4.diligence.controller;

import org.nfupt4.diligence.common.HttpResponse;
import org.nfupt4.diligence.common.PageResult;
import org.nfupt4.diligence.controller.dto.request.ApprovalDTO;
import org.nfupt4.diligence.controller.dto.request.RequestWrapper;
import org.nfupt4.diligence.controller.dto.response.ApplicationVO;
import org.nfupt4.diligence.service.ApplicationService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/v1/application")
@RequiredArgsConstructor
@Slf4j
public class ApplicationController {

    private final ApplicationService applicationService;

    @PutMapping("/{appId}/approve")
    @PreAuthorize("hasRole('DEPT_LEADER') or hasRole('ADMIN')")
    public HttpResponse<Void> approve(
            @PathVariable Long appId,
            @Valid @RequestBody RequestWrapper<ApprovalDTO> request,
            @RequestAttribute Long employeeId) {
        applicationService.approve(appId, employeeId, request.getData());
        return HttpResponse.success(null);
    }

    @GetMapping("/pending-approvals")
    @PreAuthorize("hasRole('DEPT_LEADER') or hasRole('ADMIN')")
    public HttpResponse<PageResult<ApplicationVO>> getPendingApprovals(
            @RequestAttribute Long employeeId,
            @RequestParam(defaultValue = "1") Integer pageNum,
            @RequestParam(defaultValue = "10") Integer pageSize) {
        PageResult<ApplicationVO> result = applicationService.getPendingApprovals(employeeId, pageNum, pageSize);
        return HttpResponse.success(result);
    }

}