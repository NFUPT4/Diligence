package org.nfupt4.diligence.controller.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.nfupt4.diligence.common.GenderEnum;
import org.nfupt4.diligence.common.RoleEnum;
import org.nfupt4.diligence.common.StatusEnum;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeVO {

    private Long employeeId;
    private String empNo;
    private String name;
    private GenderEnum gender;
    private String phone;
    private String email;
    private Long deptId;
    private String deptName;
    private Long positionId;
    private String positionName;
    private RoleEnum role;
    private Long groupId;
    private String groupName;
    private StatusEnum status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;

}