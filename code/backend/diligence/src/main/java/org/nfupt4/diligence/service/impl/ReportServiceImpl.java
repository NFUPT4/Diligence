package org.nfupt4.diligence.service.impl;

import org.nfupt4.diligence.common.PageResult;
import org.nfupt4.diligence.common.RoleEnum;
import org.nfupt4.diligence.controller.dto.request.DepartmentReportQuery;
import org.nfupt4.diligence.controller.dto.response.EmployeeReportVO;
import org.nfupt4.diligence.exception.BusinessException;
import org.nfupt4.diligence.repository.entry.ClockRecord;
import org.nfupt4.diligence.repository.entry.Department;
import org.nfupt4.diligence.repository.entry.Employee;
import org.nfupt4.diligence.repository.jpa.ClockRecordRepository;
import org.nfupt4.diligence.repository.jpa.DepartmentRepository;
import org.nfupt4.diligence.repository.jpa.EmployeeRepository;
import org.nfupt4.diligence.service.ReportService;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {

    private static final Integer STATUS_NORMAL = 0;
    private static final Integer STATUS_LATE = 1;
    private static final Integer STATUS_EARLY = 2;
    private static final Integer VALID = 1;
    private static final Integer INVALID = 0;

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final ClockRecordRepository clockRecordRepository;

    @Override
    public PageResult<EmployeeReportVO> getDepartmentReport(Long currentEmployeeId, DepartmentReportQuery query, Integer pageNum, Integer pageSize) {
        Employee currentEmployee = employeeRepository.findById(currentEmployeeId)
                .orElseThrow(() -> new BusinessException(404, "员工不存在"));

        RoleEnum role = currentEmployee.getRole();
        Long requestDeptId = query.getDeptId();

        if (role == RoleEnum.EMPLOYEE) {
            throw new BusinessException(403, "无权限访问此报表");
        }

        if (role == RoleEnum.DEPT_LEADER) {
            if (requestDeptId == null) {
                requestDeptId = currentEmployee.getDepartment().getDeptId();
            } else if (!requestDeptId.equals(currentEmployee.getDepartment().getDeptId())) {
                throw new BusinessException(403, "无权限访问其他部门的报表");
            }
        }

        LocalDate startDate = query.getStartDate() != null ? query.getStartDate() : LocalDate.now().withDayOfMonth(1);
        LocalDate endDate = query.getEndDate() != null ? query.getEndDate() : LocalDate.now();

        List<Employee> employees;
        if (requestDeptId != null) {
            employees = employeeRepository.findByDepartment_DeptId(requestDeptId);
        } else {
            employees = employeeRepository.findAll();
        }

        if (query.getName() != null && !query.getName().isBlank()) {
            employees = employees.stream()
                    .filter(e -> e.getName().contains(query.getName()))
                    .collect(Collectors.toList());
        }

        int totalEmployees = employees.size();
        int start = (pageNum - 1) * pageSize;
        int end = Math.min(start + pageSize, totalEmployees);
        List<Employee> pagedEmployees = start < totalEmployees ? employees.subList(start, end) : Collections.emptyList();

        List<EmployeeReportVO> reports = new ArrayList<>();
        for (Employee employee : pagedEmployees) {
            EmployeeReportVO report = calculateEmployeeReport(employee, startDate, endDate);
            reports.add(report);
        }

        return PageResult.of(reports, (long) totalEmployees, pageNum, pageSize);
    }

    private EmployeeReportVO calculateEmployeeReport(Employee employee, LocalDate startDate, LocalDate endDate) {
        List<ClockRecord> records = clockRecordRepository.findByEmployee_EmployeeIdAndClockDateBetween(
                employee.getEmployeeId(), startDate, endDate);

        Map<LocalDate, List<ClockRecord>> recordsByDate = records.stream()
                .collect(Collectors.groupingBy(ClockRecord::getClockDate));

        int totalDays = (int) (endDate.toEpochDay() - startDate.toEpochDay() + 1);
        int normalDays = 0;
        int lateDays = 0;
        int earlyDays = 0;
        int validClockDays = 0;
        int invalidClockDays = 0;

        Set<LocalDate> clockedDates = recordsByDate.keySet();

        for (LocalDate date : clockedDates) {
            List<ClockRecord> dayRecords = recordsByDate.get(date);

            boolean hasInvalid = dayRecords.stream().anyMatch(r -> INVALID.equals(r.getIsValid()));
            if (hasInvalid) {
                invalidClockDays++;
            } else {
                validClockDays++;
            }

            boolean hasLate = dayRecords.stream().anyMatch(r -> STATUS_LATE.equals(r.getStatus()));
            boolean hasEarly = dayRecords.stream().anyMatch(r -> STATUS_EARLY.equals(r.getStatus()));

            if (hasLate) {
                lateDays++;
            } else if (hasEarly) {
                earlyDays++;
            } else {
                normalDays++;
            }
        }

        int absentDays = totalDays - clockedDates.size();
        if (absentDays < 0) {
            absentDays = 0;
        }

        return EmployeeReportVO.builder()
                .employeeId(employee.getEmployeeId())
                .empNo(employee.getEmpNo())
                .name(employee.getName())
                .deptName(employee.getDepartment() != null ? employee.getDepartment().getDeptName() : null)
                .positionName(employee.getPosition() != null ? employee.getPosition().getPositionName() : null)
                .totalDays(totalDays)
                .normalDays(normalDays)
                .lateDays(lateDays)
                .earlyDays(earlyDays)
                .absentDays(absentDays)
                .validClockDays(validClockDays)
                .invalidClockDays(invalidClockDays)
                .build();
    }

}