package org.nfupt4.diligence.service;


import org.nfupt4.diligence.service.dto.TodayAttendanceStatusResponse;

public interface ReportService {

    TodayAttendanceStatusResponse getTodayAttendanceStatus(Long employeeId);
}
