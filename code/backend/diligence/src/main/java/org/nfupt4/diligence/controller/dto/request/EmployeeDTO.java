package org.nfupt4.diligence.controller.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.nfupt4.diligence.common.GenderEnum;
import org.nfupt4.diligence.common.RoleEnum;

@Data
public class EmployeeDTO {

    @NotBlank(message = "工号不能为空")
    private String empNo;

    @NotBlank(message = "姓名不能为空")
    private String name;

    private GenderEnum gender;

    private String phone;

    private String email;

    @NotNull(message = "部门ID不能为空")
    private Long deptId;

    private Long positionId;

    private RoleEnum role;

    private Long groupId;

}