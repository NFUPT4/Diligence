package org.nfupt4.diligence.service.impl;


import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.nfupt4.diligence.repository.entry.*;
import org.nfupt4.diligence.repository.jpa.AttendanceGroupRepository;
import org.nfupt4.diligence.repository.jpa.ClockRecordRepository;
import org.nfupt4.diligence.service.ReportService;
import org.nfupt4.diligence.service.dto.TodayAttendanceStatusItem;
import org.nfupt4.diligence.service.dto.TodayAttendanceStatusResponse;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {

    private final ClockRecordRepository clockRecordRepository;
    private final AttendanceGroupRepository attendanceGroupRepository;

    @Override
    public TodayAttendanceStatusResponse getTodayAttendanceStatus(Long employeeId) {
        LocalDate today = LocalDate.now();
        List<ClockRecord> todayRecords = clockRecordRepository.findByEmployee_EmployeeIdAndClockDate(employeeId, today);

        Map<Integer, List<ClockRecord>> recordsByType = todayRecords.stream()
                .collect(Collectors.groupingBy(ClockRecord::getClockType));

        List<TodayAttendanceStatusItem> statusItems = new ArrayList<>();

        AttendanceGroup attendanceGroup = attendanceGroupRepository.findAttendanceGroupByEmployeeId(employeeId)
                .orElse(null);

        if (attendanceGroup == null || attendanceGroup.getRule() == null) {
            log.warn("员工 {} 未分配考勤组或考勤规则", employeeId);
            return TodayAttendanceStatusResponse.builder()
                    .status(statusItems)
                    .build();
        }

        AttendanceRule rule = attendanceGroup.getRule();
        Set<Location> locations = attendanceGroup.getLocations();

        for (Location location : locations) {
            List<TodayAttendanceStatusItem> itemsForLocation = buildStatusItemsForLocation(
                    location, rule, recordsByType, today);
            statusItems.addAll(itemsForLocation);
        }

        return TodayAttendanceStatusResponse.builder()
                .status(statusItems)
                .build();
    }

    private List<TodayAttendanceStatusItem> buildStatusItemsForLocation(
            Location location,
            AttendanceRule rule,
            Map<Integer, List<ClockRecord>> recordsByType,
            LocalDate today) {

        List<TodayAttendanceStatusItem> items = new ArrayList<>();

        LocalTime morningStart = rule.getMorningStart();
        LocalTime morningEnd = rule.getMorningEnd();
        LocalTime afternoonStart = rule.getAfternoonStart();
        LocalTime afternoonEnd = rule.getAfternoonEnd();
        Integer lateMinutes = rule.getLateMinutes() != null ? rule.getLateMinutes() : 30;

        if (morningStart != null && morningEnd != null) {
            TodayAttendanceStatusItem morningItem = buildMorningStatusItem(
                    location, morningStart, morningEnd, lateMinutes,
                    recordsByType.getOrDefault(0, Collections.emptyList()), today);
            items.add(morningItem);
        }

        if (afternoonStart != null && afternoonEnd != null) {
            TodayAttendanceStatusItem afternoonItem = buildAfternoonStatusItem(
                    location, afternoonStart, afternoonEnd, lateMinutes,
                    recordsByType.getOrDefault(1, Collections.emptyList()), today);
            items.add(afternoonItem);
        }

        return items;
    }

    private TodayAttendanceStatusItem buildMorningStatusItem(
            Location location,
            LocalTime morningStart,
            LocalTime morningEnd,
            Integer lateMinutes,
            List<ClockRecord> workClockRecords,
            LocalDate today) {

        LocalDateTime periodStart = LocalDateTime.of(today, morningStart);
        LocalDateTime periodEnd = LocalDateTime.of(today, morningEnd);
        LocalDateTime lateThreshold = periodStart.plusMinutes(lateMinutes);

        LocalDateTime actualClockTime = null;
        Integer status = determineStatus(workClockRecords, periodStart, periodEnd, lateThreshold);

        if (!workClockRecords.isEmpty()) {
            actualClockTime = workClockRecords.get(0).getClockTime();
        }

        return TodayAttendanceStatusItem.builder()
                .locationId(location.getLocId().intValue())
                .name(location.getLocName())
                .state(status)
                .startTime(actualClockTime)
                .endTime(null)
                .build();
    }

    private TodayAttendanceStatusItem buildAfternoonStatusItem(
            Location location,
            LocalTime afternoonStart,
            LocalTime afternoonEnd,
            Integer lateMinutes,
            List<ClockRecord> offWorkClockRecords,
            LocalDate today) {

        LocalDateTime periodStart = LocalDateTime.of(today, afternoonStart);
        LocalDateTime periodEnd = LocalDateTime.of(today, afternoonEnd);

        LocalDateTime actualClockTime = null;
        Integer status = determineOffWorkStatus(offWorkClockRecords, periodStart, periodEnd);

        if (!offWorkClockRecords.isEmpty()) {
            actualClockTime = offWorkClockRecords.get(0).getClockTime();
        }

        return TodayAttendanceStatusItem.builder()
                .locationId(location.getLocId().intValue())
                .name(location.getLocName())
                .state(status)
                .startTime(null)
                .endTime(actualClockTime)
                .build();
    }

    private Integer determineStatus(
            List<ClockRecord> clockRecords,
            LocalDateTime periodStart,
            LocalDateTime periodEnd,
            LocalDateTime lateThreshold) {

        LocalDateTime now = LocalDateTime.now();

        if (now.isBefore(periodStart)) {
            return 5;
        }

        if (clockRecords.isEmpty()) {
            if (now.isAfter(periodEnd)) {
                return 2;
            } else if (now.isAfter(lateThreshold)) {
                return 1;
            } else {
                return 4;
            }
        }

        LocalDateTime clockTime = clockRecords.get(0).getClockTime();
        if (clockTime.isAfter(lateThreshold)) {
            return 1;
        }

        return 0;
    }

    private Integer determineOffWorkStatus(
            List<ClockRecord> clockRecords,
            LocalDateTime periodStart,
            LocalDateTime periodEnd) {

        LocalDateTime now = LocalDateTime.now();

        if (now.isBefore(periodStart)) {
            return 5;
        }

        if (clockRecords.isEmpty()) {
            if (now.isAfter(periodEnd)) {
                return 2;
            } else {
                return 4;
            }
        }

        return 0;
    }
}

