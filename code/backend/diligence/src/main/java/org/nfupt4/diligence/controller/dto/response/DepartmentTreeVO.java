package org.nfupt4.diligence.controller.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentTreeVO {

    private Long deptId;
    private String deptName;
    private Long parentId;
    private Long deptLeaderId;
    private String deptLeaderName;
    private Integer status;
    private LocalDateTime createTime;
    private List<DepartmentTreeVO> children;

}