package org.nfupt4.diligence.controller;

import org.nfupt4.diligence.common.HttpResponse;
import org.nfupt4.diligence.common.PageResult;
import org.nfupt4.diligence.controller.dto.request.DepartmentReportQuery;
import org.nfupt4.diligence.controller.dto.response.EmployeeReportVO;
import org.nfupt4.diligence.service.ReportService;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/v1/report")
@RequiredArgsConstructor
@Slf4j
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/department")
    public HttpResponse<PageResult<EmployeeReportVO>> getDepartmentReport(
            @RequestAttribute Long employeeId,
            @RequestParam(required = false) Long deptId,
            @RequestParam(required = false) java.time.LocalDate startDate,
            @RequestParam(required = false) java.time.LocalDate endDate,
            @RequestParam(required = false) String name,
            @RequestParam(defaultValue = "1") Integer pageNum,
            @RequestParam(defaultValue = "10") Integer pageSize) {

        DepartmentReportQuery query = new DepartmentReportQuery();
        query.setDeptId(deptId);
        query.setStartDate(startDate);
        query.setEndDate(endDate);
        query.setName(name);

        PageResult<EmployeeReportVO> result = reportService.getDepartmentReport(employeeId, query, pageNum, pageSize);
        return HttpResponse.success(result);
    }

}