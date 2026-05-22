package org.nfupt4.diligence.controller;


import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.nfupt4.diligence.common.HttpResponse;
import org.nfupt4.diligence.exception.BusinessException;
import org.nfupt4.diligence.service.ReportService;
import org.nfupt4.diligence.service.dto.TodayAttendanceStatusResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/report/user")
@Slf4j
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/today-attendance-status")
    public HttpResponse<TodayAttendanceStatusResponse> getTodayAttendanceStatus() {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BusinessException(401, "请先登录");
        }

        Long employeeId = (Long) authentication.getPrincipal();
        log.debug("获取当日考勤状态: employeeId={}", employeeId);

        TodayAttendanceStatusResponse response = reportService.getTodayAttendanceStatus(employeeId);

        return HttpResponse.success(response);
    }
}
