package org.nfupt4.diligence.controller;

import org.nfupt4.diligence.common.HttpResponse;
import org.nfupt4.diligence.controller.dto.request.PositionDTO;
import org.nfupt4.diligence.controller.dto.request.PositionUpdateDTO;
import org.nfupt4.diligence.controller.dto.request.RequestWrapper;
import org.nfupt4.diligence.controller.dto.response.PositionVO;
import org.nfupt4.diligence.service.AdminService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/positions")
@RequiredArgsConstructor
@Slf4j
public class PositionController {

    private final AdminService adminService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public HttpResponse<List<PositionVO>> getPositions(@RequestParam(required = false) Long deptId) {
        List<PositionVO> result = adminService.getPositions(deptId);
        return HttpResponse.success(result);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public HttpResponse<PositionVO> addPosition(@Valid @RequestBody RequestWrapper<PositionDTO> request) {
        PositionVO result = adminService.addPosition(request.getData());
        return HttpResponse.success(result);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public HttpResponse<PositionVO> updatePosition(
            @PathVariable Long id,
            @Valid @RequestBody RequestWrapper<PositionUpdateDTO> request) {
        PositionVO result = adminService.updatePosition(id, request.getData());
        return HttpResponse.success(result);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public HttpResponse<Void> deletePosition(@PathVariable Long id) {
        adminService.deletePosition(id);
        return HttpResponse.success(null);
    }

}