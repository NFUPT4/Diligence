package org.nfupt4.diligence.controller;

import org.nfupt4.diligence.common.HttpResponse;
import org.nfupt4.diligence.controller.dto.request.DepartmentDTO;
import org.nfupt4.diligence.controller.dto.request.DepartmentUpdateDTO;
import org.nfupt4.diligence.controller.dto.request.RequestWrapper;
import org.nfupt4.diligence.controller.dto.response.DepartmentTreeVO;
import org.nfupt4.diligence.service.AdminService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/departments")
@RequiredArgsConstructor
@Slf4j
public class DepartmentController {

    private final AdminService adminService;

    @GetMapping("/tree")
    @PreAuthorize("hasRole('ADMIN')")
    public HttpResponse<List<DepartmentTreeVO>> getDepartmentTree() {
        List<DepartmentTreeVO> result = adminService.getDepartmentTree();
        return HttpResponse.success(result);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public HttpResponse<DepartmentTreeVO> addDepartment(@Valid @RequestBody RequestWrapper<DepartmentDTO> request) {
        DepartmentTreeVO result = adminService.addDepartment(request.getData());
        return HttpResponse.success(result);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public HttpResponse<DepartmentTreeVO> updateDepartment(
            @PathVariable Long id,
            @Valid @RequestBody RequestWrapper<DepartmentUpdateDTO> request) {
        DepartmentTreeVO result = adminService.updateDepartment(id, request.getData());
        return HttpResponse.success(result);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public HttpResponse<Void> deleteDepartment(@PathVariable Long id) {
        adminService.deleteDepartment(id);
        return HttpResponse.success(null);
    }

}