package org.nfupt4.diligence.controller;

import org.nfupt4.diligence.common.HttpResponse;
import org.nfupt4.diligence.common.PageResult;
import org.nfupt4.diligence.common.StatusEnum;
import org.nfupt4.diligence.controller.dto.request.EmployeeDTO;
import org.nfupt4.diligence.controller.dto.request.EmployeeUpdateDTO;
import org.nfupt4.diligence.controller.dto.request.RequestWrapper;
import org.nfupt4.diligence.controller.dto.response.EmployeeVO;
import org.nfupt4.diligence.service.AdminService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/admin/employees")
@RequiredArgsConstructor
@Slf4j
public class AdminController {

    private final AdminService adminService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public HttpResponse<PageResult<EmployeeVO>> queryEmployees(
            @RequestParam(required = false) String empNo,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) Long deptId,
            @RequestParam(defaultValue = "1") Integer pageNum,
            @RequestParam(defaultValue = "10") Integer pageSize) {

        PageResult<EmployeeVO> result = adminService.queryEmployees(empNo, name, deptId, pageNum, pageSize);
        return HttpResponse.success(result);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public HttpResponse<EmployeeVO> addEmployee(@Valid @RequestBody RequestWrapper<EmployeeDTO> request) {
        EmployeeVO result = adminService.addEmployee(request.getData());
        return HttpResponse.success(result);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public HttpResponse<EmployeeVO> updateEmployee(
            @PathVariable Long id,
            @Valid @RequestBody RequestWrapper<EmployeeUpdateDTO> request) {
        EmployeeVO result = adminService.updateEmployee(id, request.getData());
        return HttpResponse.success(result);
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public HttpResponse<Void> updateEmployeeStatus(
            @PathVariable Long id,
            @RequestParam StatusEnum status) {
        adminService.updateEmployeeStatus(id, status);
        return HttpResponse.success(null);
    }

    @PutMapping("/{id}/reset-password")
    @PreAuthorize("hasRole('ADMIN')")
    public HttpResponse<Void> resetPassword(@PathVariable Long id) {
        adminService.resetPassword(id);
        return HttpResponse.success(null);
    }

}