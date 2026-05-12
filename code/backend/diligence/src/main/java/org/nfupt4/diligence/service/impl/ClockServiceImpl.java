package org.nfupt4.diligence.service.impl;

import org.nfupt4.diligence.exception.BusinessException;
import org.nfupt4.diligence.repository.entry.*;
import org.nfupt4.diligence.repository.jpa.*;
import org.nfupt4.diligence.service.ClockService;
import org.nfupt4.diligence.utils.GeoUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Set;

@Service
@Slf4j
@RequiredArgsConstructor
public class ClockServiceImpl implements ClockService {

    private static final Integer CLOCK_IN = 0;
    private static final Integer CLOCK_OUT = 1;
    private static final Integer STATUS_NORMAL = 0;
    private static final Integer STATUS_LATE = 1;
    private static final Integer STATUS_EARLY = 2;
    private static final Integer VALID = 1;
    private static final Integer INVALID = 0;

    private final ClockRecordRepository clockRecordRepository;
    private final EmployeeRepository employeeRepository;
    private final AttendanceGroupRepository attendanceGroupRepository;
    private final AttendanceRuleRepository attendanceRuleRepository;

    @Override
    @Transactional
    public ClockRecord clock(Long employeeId, Integer clockType, BigDecimal longitude, BigDecimal latitude, String location) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new BusinessException(404, "员工不存在"));

        if (employee.getAttendanceGroup() == null) {
            throw new BusinessException(400, "员工未分配考勤组");
        }

        AttendanceGroup group = attendanceGroupRepository.findById(employee.getAttendanceGroup().getGroupId())
                .orElseThrow(() -> new BusinessException(404, "考勤组不存在"));

        Integer isValid = validateLocation(group, longitude, latitude);

        Integer status = STATUS_NORMAL;
        if (isValid == VALID) {
            status = judgeStatus(group, clockType, LocalDateTime.now());
        }

        ClockRecord record = new ClockRecord();
        record.setEmployee(employee);
        record.setClockDate(LocalDate.now());
        record.setClockTime(LocalDateTime.now());
        record.setClockType(clockType);
        record.setLongitude(longitude);
        record.setLatitude(latitude);
        record.setLocation(location);
        record.setIsValid(isValid);
        record.setStatus(status);

        ClockRecord saved = clockRecordRepository.save(record);
        log.info("打卡成功: employeeId={}, clockType={}, isValid={}, status={}", employeeId, clockType, isValid, status);

        return saved;
    }

    private Integer validateLocation(AttendanceGroup group, BigDecimal longitude, BigDecimal latitude) {
        Set<Location> locations = group.getLocations();
        
        if (locations == null || locations.isEmpty()) {
            return VALID;
        }

        for (Location loc : locations) {
            double distance = GeoUtil.calculateDistance(
                    latitude, longitude,
                    loc.getLatitude(), loc.getLongitude()
            );

            if (distance <= loc.getRadius()) {
                return VALID;
            }
        }

        return INVALID;
    }

    private Integer judgeStatus(AttendanceGroup group, Integer clockType, LocalDateTime clockTime) {
        if (group.getRule() == null) {
            return STATUS_NORMAL;
        }

        AttendanceRule rule = attendanceRuleRepository.findById(group.getRule().getRuleId())
                .orElse(null);

        if (rule == null) {
            return STATUS_NORMAL;
        }

        LocalTime time = clockTime.toLocalTime();

        if (CLOCK_IN.equals(clockType)) {
            return judgeClockInStatus(rule, time);
        } else if (CLOCK_OUT.equals(clockType)) {
            return judgeClockOutStatus(rule, time);
        }

        return STATUS_NORMAL;
    }

    private Integer judgeClockInStatus(AttendanceRule rule, LocalTime clockTime) {
        LocalTime morningStart = rule.getMorningStart();
        
        if (morningStart == null) {
            return STATUS_NORMAL;
        }

        LocalTime lateThreshold = morningStart.plusMinutes(rule.getLateMinutes() != null ? rule.getLateMinutes() : 30);

        if (clockTime.isBefore(morningStart) || clockTime.equals(morningStart)) {
            return STATUS_NORMAL;
        } else if (clockTime.isBefore(lateThreshold) || clockTime.equals(lateThreshold)) {
            return STATUS_LATE;
        } else {
            return STATUS_LATE;
        }
    }

    private Integer judgeClockOutStatus(AttendanceRule rule, LocalTime clockTime) {
        LocalTime afternoonEnd = rule.getAfternoonEnd();
        
        if (afternoonEnd == null) {
            return STATUS_NORMAL;
        }

        LocalTime earlyThreshold = afternoonEnd.minusMinutes(rule.getEarlyMinutes() != null ? rule.getEarlyMinutes() : 30);

        if (clockTime.isAfter(afternoonEnd) || clockTime.equals(afternoonEnd)) {
            return STATUS_NORMAL;
        } else if (clockTime.isAfter(earlyThreshold) || clockTime.equals(earlyThreshold)) {
            return STATUS_NORMAL;
        } else {
            return STATUS_EARLY;
        }
    }

}