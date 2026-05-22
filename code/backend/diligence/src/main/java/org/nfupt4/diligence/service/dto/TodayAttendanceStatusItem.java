package org.nfupt4.diligence.service.dto;


import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TodayAttendanceStatusItem {
    private Integer locationId;
    private String name;
    private Integer state;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
}
