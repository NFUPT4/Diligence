package org.nfupt4.diligence.controller.dto.request;

import lombok.Data;
import java.time.LocalDate;

@Data
public class DepartmentReportQuery {

    private Long deptId;

    private LocalDate startDate;

    private LocalDate endDate;

    private String name;

}