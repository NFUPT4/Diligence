// Copyright (c) 2026 NFUPT4. All rights reserved.
// This source code is licensed under the CC BY-NC-SA
// (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
// This software is protected by copyright law. Reproduction, distribution, or use for commercial
// purposes is prohibited without the organization's permission. If you have any questions or require
// permission, please contact NFUPT4 https://gitee.com/nfupt4.

package org.nfupt4.diligence.controller;

import org.nfupt4.diligence.common.HttpResponse;
import org.nfupt4.diligence.exception.BusinessException;
import org.nfupt4.diligence.repository.entry.Employee;
import org.nfupt4.diligence.repository.jpa.ClockRecordRepository;
import org.nfupt4.diligence.repository.jpa.EmployeeRepository;
import org.nfupt4.diligence.utils.JwtUtil;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/statistic")
@Slf4j
@RequiredArgsConstructor
public class StatisticController {

    private final JwtUtil jwtUtil;
    private final EmployeeRepository employeeRepository;
    private final ClockRecordRepository clockRecordRepository;

    @GetMapping("/user/attendance-rate")
    public HttpResponse<Map<String, Object>> getUserAttendanceRate(@RequestHeader("Authorization") String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            throw new BusinessException(401, "请先登录");
        }

        String token = authorization.substring(7);

        if (!jwtUtil.validateToken(token)) {
            throw new BusinessException(401, "请先登录");
        }

        Long employeeId = jwtUtil.getEmployeeIdFromToken(token);

        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new BusinessException(404, "用户不存在"));

        LocalDate today = LocalDate.now();
        YearMonth currentMonth = YearMonth.from(today);
        LocalDate startDate = currentMonth.atDay(1);
        LocalDate endDate = currentMonth.atEndOfMonth();

        long validAttendanceDays = clockRecordRepository.countDistinctClockDateByEmployeeAndClockDateBetweenAndIsValid(
                employee, startDate, endDate, 1);

        int totalWorkDays = calculateWorkDays(currentMonth);

        BigDecimal personalRate = BigDecimal.ZERO;
        if (totalWorkDays > 0) {
            personalRate = BigDecimal.valueOf(validAttendanceDays)
                    .divide(BigDecimal.valueOf(totalWorkDays), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100));
        }

        BigDecimal deptAvgRate = calculateDeptAvgRate(employee.getDepartment(), startDate, endDate, totalWorkDays);

        Map<String, Object> result = new HashMap<>();
        result.put("personalRate", personalRate.setScale(2, RoundingMode.HALF_UP));
        result.put("deptAvgRate", deptAvgRate.setScale(2, RoundingMode.HALF_UP));

        return HttpResponse.success(result);
    }

    private int calculateWorkDays(YearMonth yearMonth) {
        int workDays = 0;
        int daysInMonth = yearMonth.lengthOfMonth();
        
        for (int day = 1; day <= daysInMonth; day++) {
            LocalDate date = yearMonth.atDay(day);
            DayOfWeek dayOfWeek = date.getDayOfWeek();
            if (dayOfWeek != DayOfWeek.SATURDAY && dayOfWeek != DayOfWeek.SUNDAY) {
                workDays++;
            }
        }
        return workDays;
    }

    private BigDecimal calculateDeptAvgRate(org.nfupt4.diligence.repository.entry.Department department, 
                                            LocalDate startDate, LocalDate endDate, int totalWorkDays) {
        if (department == null) {
            return BigDecimal.ZERO;
        }
        
        return clockRecordRepository.calculateDeptAttendanceRate(department.getDeptId(), startDate, endDate, totalWorkDays)
                .orElse(BigDecimal.ZERO);
    }
}