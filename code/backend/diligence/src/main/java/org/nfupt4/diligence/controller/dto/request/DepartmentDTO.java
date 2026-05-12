package org.nfupt4.diligence.controller.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class DepartmentDTO {

    @NotBlank(message = "部门名称不能为空")
    private String deptName;

    private Long parentId;

    private Long deptLeaderId;

}