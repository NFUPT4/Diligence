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
import org.nfupt4.diligence.repository.jpa.EmployeeRepository;
import org.nfupt4.diligence.service.dto.UserInfo;
import org.nfupt4.diligence.utils.JwtUtil;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/v1/user")
@Slf4j
@RequiredArgsConstructor
public class UserController {

    private final JwtUtil jwtUtil;
    private final EmployeeRepository employeeRepository;

    @PostMapping("/info")
    public HttpResponse<UserInfo> getUserInfo(@RequestHeader("Authorization") String authorization) {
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

        UserInfo userInfo = UserInfo.builder()
                .employeeId(employee.getEmployeeId())
                .empNo(employee.getEmpNo())
                .name(employee.getName())
                .role(employee.getRole().getCode())
                .deptId(employee.getDepartment() != null ? employee.getDepartment().getDeptId() : null)
                .deptName(employee.getDepartment() != null ? employee.getDepartment().getDeptName() : null)
                .build();

        return HttpResponse.success(userInfo);
    }
}