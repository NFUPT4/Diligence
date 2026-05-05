package org.nfupt4.diligence.service;

import org.nfupt4.diligence.common.PageResult;
import org.nfupt4.diligence.controller.dto.request.EmployeeDTO;
import org.nfupt4.diligence.controller.dto.request.EmployeeUpdateDTO;
import org.nfupt4.diligence.controller.dto.request.DepartmentDTO;
import org.nfupt4.diligence.controller.dto.request.DepartmentUpdateDTO;
import org.nfupt4.diligence.controller.dto.request.PositionDTO;
import org.nfupt4.diligence.controller.dto.request.PositionUpdateDTO;
import org.nfupt4.diligence.controller.dto.response.EmployeeVO;
import org.nfupt4.diligence.controller.dto.response.DepartmentTreeVO;
import org.nfupt4.diligence.controller.dto.response.PositionVO;
import org.nfupt4.diligence.common.StatusEnum;
import java.util.List;

public interface AdminService {

    PageResult<EmployeeVO> queryEmployees(String empNo, String name, Long deptId, Integer pageNum, Integer pageSize);

    EmployeeVO addEmployee(EmployeeDTO employeeDTO);

    EmployeeVO updateEmployee(Long id, EmployeeUpdateDTO updateDTO);

    void updateEmployeeStatus(Long id, StatusEnum status);

    void resetPassword(Long id);

    List<DepartmentTreeVO> getDepartmentTree();

    DepartmentTreeVO addDepartment(DepartmentDTO departmentDTO);

    DepartmentTreeVO updateDepartment(Long id, DepartmentUpdateDTO updateDTO);

    void deleteDepartment(Long id);

    List<PositionVO> getPositions(Long deptId);

    PositionVO addPosition(PositionDTO positionDTO);

    PositionVO updatePosition(Long id, PositionUpdateDTO updateDTO);

    void deletePosition(Long id);

}