package org.nfupt4.diligence.service;

import org.nfupt4.diligence.common.PageResult;
import org.nfupt4.diligence.controller.dto.request.DepartmentReportQuery;
import org.nfupt4.diligence.controller.dto.response.EmployeeReportVO;

public interface ReportService {

    PageResult<EmployeeReportVO> getDepartmentReport(Long currentEmployeeId, DepartmentReportQuery query, Integer pageNum, Integer pageSize);

}