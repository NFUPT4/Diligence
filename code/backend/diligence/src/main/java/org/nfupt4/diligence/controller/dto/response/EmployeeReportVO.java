package org.nfupt4.diligence.controller.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeReportVO {

    private Long employeeId;
    private String empNo;
    private String name;
    private String deptName;
    private String positionName;
    private Integer totalDays;
    private Integer normalDays;
    private Integer lateDays;
    private Integer earlyDays;
    private Integer absentDays;
    private Integer validClockDays;
    private Integer invalidClockDays;

}