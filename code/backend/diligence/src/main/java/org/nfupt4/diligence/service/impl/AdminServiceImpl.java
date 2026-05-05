package org.nfupt4.diligence.service.impl;

import org.nfupt4.diligence.common.PageResult;
import org.nfupt4.diligence.common.StatusEnum;
import org.nfupt4.diligence.controller.dto.request.EmployeeDTO;
import org.nfupt4.diligence.controller.dto.request.EmployeeUpdateDTO;
import org.nfupt4.diligence.controller.dto.request.DepartmentDTO;
import org.nfupt4.diligence.controller.dto.request.DepartmentUpdateDTO;
import org.nfupt4.diligence.controller.dto.request.PositionDTO;
import org.nfupt4.diligence.controller.dto.request.PositionUpdateDTO;
import org.nfupt4.diligence.controller.dto.response.EmployeeVO;
import org.nfupt4.diligence.controller.dto.response.DepartmentTreeVO;
import org.nfupt4.diligence.controller.dto.response.PositionVO;
import org.nfupt4.diligence.exception.BusinessException;
import org.nfupt4.diligence.repository.entry.AttendanceGroup;
import org.nfupt4.diligence.repository.entry.Department;
import org.nfupt4.diligence.repository.entry.Employee;
import org.nfupt4.diligence.repository.entry.Position;
import org.nfupt4.diligence.repository.jpa.AttendanceGroupRepository;
import org.nfupt4.diligence.repository.jpa.DepartmentRepository;
import org.nfupt4.diligence.repository.jpa.EmployeeRepository;
import org.nfupt4.diligence.repository.jpa.PositionRepository;
import org.nfupt4.diligence.service.AdminService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private static final String DEFAULT_PASSWORD = "Diligence@123";

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final PositionRepository positionRepository;
    private final AttendanceGroupRepository attendanceGroupRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public PageResult<EmployeeVO> queryEmployees(String empNo, String name, Long deptId, Integer pageNum, Integer pageSize) {
        Pageable pageable = PageRequest.of(pageNum - 1, pageSize, Sort.by(Sort.Direction.DESC, "createTime"));

        String empNoParam = (empNo != null && !empNo.isBlank()) ? empNo : "";
        String nameParam = (name != null && !name.isBlank()) ? name : "";

        Page<Employee> page;
        if (deptId != null) {
            page = employeeRepository.findByEmpNoContainingAndNameContainingAndDepartment_DeptId(
                    empNoParam, nameParam, deptId, pageable);
        } else {
            page = employeeRepository.findAll(pageable);
        }

        List<EmployeeVO> records = page.getContent().stream()
                .map(this::convertToVO)
                .collect(Collectors.toList());

        return PageResult.of(records, page.getTotalElements(), pageNum, pageSize);
    }

    @Override
    @Transactional
    public EmployeeVO addEmployee(EmployeeDTO employeeDTO) {
        if (employeeRepository.existsByEmpNo(employeeDTO.getEmpNo())) {
            throw new BusinessException(400, "工号已存在");
        }

        Employee employee = new Employee();
        employee.setEmpNo(employeeDTO.getEmpNo());
        employee.setPasswordHash(passwordEncoder.encode(DEFAULT_PASSWORD));
        employee.setName(employeeDTO.getName());
        employee.setGender(employeeDTO.getGender());
        employee.setPhone(employeeDTO.getPhone());
        employee.setEmail(employeeDTO.getEmail());
        employee.setRole(employeeDTO.getRole());

        if (employeeDTO.getDeptId() != null) {
            Department dept = departmentRepository.findById(employeeDTO.getDeptId())
                    .orElseThrow(() -> new BusinessException(400, "部门不存在"));
            employee.setDepartment(dept);
        }

        if (employeeDTO.getPositionId() != null) {
            Position position = positionRepository.findById(employeeDTO.getPositionId())
                    .orElseThrow(() -> new BusinessException(400, "职位不存在"));
            employee.setPosition(position);
        }

        if (employeeDTO.getGroupId() != null) {
            AttendanceGroup group = attendanceGroupRepository.findById(employeeDTO.getGroupId())
                    .orElseThrow(() -> new BusinessException(400, "考勤组不存在"));
            employee.setAttendanceGroup(group);
        }

        employee.setStatus(StatusEnum.ENABLED);

        Employee saved = employeeRepository.save(employee);
        log.info("新增员工: {}, 工号: {}", saved.getName(), saved.getEmpNo());

        return convertToVO(saved);
    }

    @Override
    @Transactional
    public EmployeeVO updateEmployee(Long id, EmployeeUpdateDTO updateDTO) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "员工不存在"));

        employee.setName(updateDTO.getName());
        employee.setGender(updateDTO.getGender());
        employee.setPhone(updateDTO.getPhone());
        employee.setEmail(updateDTO.getEmail());
        employee.setRole(updateDTO.getRole());

        if (updateDTO.getDeptId() != null) {
            Department dept = departmentRepository.findById(updateDTO.getDeptId())
                    .orElseThrow(() -> new BusinessException(400, "部门不存在"));
            employee.setDepartment(dept);
        }

        if (updateDTO.getPositionId() != null) {
            Position position = positionRepository.findById(updateDTO.getPositionId())
                    .orElseThrow(() -> new BusinessException(400, "职位不存在"));
            employee.setPosition(position);
        }

        if (updateDTO.getGroupId() != null) {
            AttendanceGroup group = attendanceGroupRepository.findById(updateDTO.getGroupId())
                    .orElseThrow(() -> new BusinessException(400, "考勤组不存在"));
            employee.setAttendanceGroup(group);
        }

        Employee saved = employeeRepository.save(employee);
        log.info("更新员工: {}, 工号: {}", saved.getName(), saved.getEmpNo());

        return convertToVO(saved);
    }

    @Override
    @Transactional
    public void updateEmployeeStatus(Long id, StatusEnum status) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "员工不存在"));

        employee.setStatus(status);
        employeeRepository.save(employee);

        log.info("更新员工状态: {}, 工号: {}, 状态: {}", employee.getName(), employee.getEmpNo(), status);
    }

    @Override
    @Transactional
    public void resetPassword(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "员工不存在"));

        employee.setPasswordHash(passwordEncoder.encode(DEFAULT_PASSWORD));
        employeeRepository.save(employee);

        log.info("重置员工密码: {}, 工号: {}", employee.getName(), employee.getEmpNo());
    }

    @Override
    public List<DepartmentTreeVO> getDepartmentTree() {
        List<Department> rootDepts = departmentRepository.findByParentIsNull();
        return rootDepts.stream()
                .map(this::buildDepartmentTree)
                .collect(Collectors.toList());
    }

    private DepartmentTreeVO buildDepartmentTree(Department department) {
        List<Department> children = departmentRepository.findByParent_DeptId(department.getDeptId());

        String leaderName = department.getDeptLeaderId() != null
                ? employeeRepository.findById(department.getDeptLeaderId())
                        .map(Employee::getName)
                        .orElse(null)
                : null;

        List<DepartmentTreeVO> childNodes = children.stream()
                .map(this::buildDepartmentTree)
                .collect(Collectors.toList());

        return DepartmentTreeVO.builder()
                .deptId(department.getDeptId())
                .deptName(department.getDeptName())
                .parentId(department.getParent() != null ? department.getParent().getDeptId() : null)
                .deptLeaderId(department.getDeptLeaderId())
                .deptLeaderName(leaderName)
                .status(department.getStatus())
                .createTime(department.getCreateTime())
                .children(childNodes)
                .build();
    }

    @Override
    @Transactional
    public DepartmentTreeVO addDepartment(DepartmentDTO departmentDTO) {
        Department department = new Department();
        department.setDeptName(departmentDTO.getDeptName());
        department.setDeptLeaderId(departmentDTO.getDeptLeaderId());

        if (departmentDTO.getParentId() != null) {
            Department parent = departmentRepository.findById(departmentDTO.getParentId())
                    .orElseThrow(() -> new BusinessException(400, "父部门不存在"));
            department.setParent(parent);
        }

        Department saved = departmentRepository.save(department);
        log.info("新增部门: {}, ID: {}", saved.getDeptName(), saved.getDeptId());

        return buildDepartmentTree(saved);
    }

    @Override
    @Transactional
    public DepartmentTreeVO updateDepartment(Long id, DepartmentUpdateDTO updateDTO) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "部门不存在"));

        if (updateDTO.getDeptName() != null) {
            department.setDeptName(updateDTO.getDeptName());
        }
        if (updateDTO.getDeptLeaderId() != null) {
            department.setDeptLeaderId(updateDTO.getDeptLeaderId());
        }

        Department saved = departmentRepository.save(department);
        log.info("更新部门: {}, ID: {}", saved.getDeptName(), saved.getDeptId());

        return buildDepartmentTree(saved);
    }

    @Override
    @Transactional
    public void deleteDepartment(Long id) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "部门不存在"));

        List<Department> children = departmentRepository.findByParent_DeptId(id);
        if (!children.isEmpty()) {
            throw new BusinessException(400, "部门下存在子部门，无法删除");
        }

        List<Employee> employees = employeeRepository.findByDepartment_DeptId(id);
        if (!employees.isEmpty()) {
            throw new BusinessException(400, "部门下存在员工，无法删除");
        }

        departmentRepository.delete(department);
        log.info("删除部门: {}, ID: {}", department.getDeptName(), id);
    }

    @Override
    public List<PositionVO> getPositions(Long deptId) {
        List<Position> positions;
        if (deptId != null) {
            positions = positionRepository.findByDeptId(deptId);
        } else {
            positions = positionRepository.findAll();
        }
        return positions.stream()
                .map(this::convertPositionToVO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public PositionVO addPosition(PositionDTO positionDTO) {
        Position position = new Position();
        position.setPositionName(positionDTO.getPositionName());
        position.setDeptId(positionDTO.getDeptId());

        Position saved = positionRepository.save(position);
        log.info("新增岗位: {}, ID: {}", saved.getPositionName(), saved.getPositionId());

        return convertPositionToVO(saved);
    }

    @Override
    @Transactional
    public PositionVO updatePosition(Long id, PositionUpdateDTO updateDTO) {
        Position position = positionRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "岗位不存在"));

        if (updateDTO.getPositionName() != null) {
            position.setPositionName(updateDTO.getPositionName());
        }
        if (updateDTO.getDeptId() != null) {
            position.setDeptId(updateDTO.getDeptId());
        }

        Position saved = positionRepository.save(position);
        log.info("更新岗位: {}, ID: {}", saved.getPositionName(), saved.getPositionId());

        return convertPositionToVO(saved);
    }

    @Override
    @Transactional
    public void deletePosition(Long id) {
        Position position = positionRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "岗位不存在"));

        List<Employee> employees = employeeRepository.findByPosition_PositionId(id);

        if (!employees.isEmpty()) {
            throw new BusinessException(400, "该岗位下存在员工，无法删除");
        }

        positionRepository.delete(position);
        log.info("删除岗位: {}, ID: {}", position.getPositionName(), id);
    }

    private PositionVO convertPositionToVO(Position position) {
        String deptName = position.getDeptId() != null
                ? departmentRepository.findById(position.getDeptId())
                        .map(Department::getDeptName)
                        .orElse(null)
                : null;

        return PositionVO.builder()
                .positionId(position.getPositionId())
                .positionName(position.getPositionName())
                .deptId(position.getDeptId())
                .deptName(deptName)
                .status(position.getStatus())
                .createTime(position.getCreateTime())
                .build();
    }

    private EmployeeVO convertToVO(Employee employee) {
        return EmployeeVO.builder()
                .employeeId(employee.getEmployeeId())
                .empNo(employee.getEmpNo())
                .name(employee.getName())
                .gender(employee.getGender())
                .phone(employee.getPhone())
                .email(employee.getEmail())
                .deptId(employee.getDepartment() != null ? employee.getDepartment().getDeptId() : null)
                .deptName(employee.getDepartment() != null ? employee.getDepartment().getDeptName() : null)
                .positionId(employee.getPosition() != null ? employee.getPosition().getPositionId() : null)
                .positionName(employee.getPosition() != null ? employee.getPosition().getPositionName() : null)
                .role(employee.getRole())
                .groupId(employee.getAttendanceGroup() != null ? employee.getAttendanceGroup().getGroupId() : null)
                .groupName(employee.getAttendanceGroup() != null ? employee.getAttendanceGroup().getGroupName() : null)
                .status(employee.getStatus())
                .createTime(employee.getCreateTime())
                .updateTime(employee.getUpdateTime())
                .build();
    }

}