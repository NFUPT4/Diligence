package org.nfupt4.diligence.controller.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class PositionDTO {

    @NotBlank(message = "岗位名称不能为空")
    private String positionName;

    private Long deptId;

}