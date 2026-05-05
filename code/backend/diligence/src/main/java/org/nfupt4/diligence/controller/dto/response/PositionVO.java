package org.nfupt4.diligence.controller.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PositionVO {

    private Long positionId;
    private String positionName;
    private Long deptId;
    private String deptName;
    private Integer status;
    private LocalDateTime createTime;

}