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
public class ApplicationVO {

    private Long appId;
    private Long employeeId;
    private String empNo;
    private String name;
    private Integer appType;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Double duration;
    private String reason;
    private String attachmentUrl;
    private Integer status;
    private Long currentApprover;
    private String approverName;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;

}