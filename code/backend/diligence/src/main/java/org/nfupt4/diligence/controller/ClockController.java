package org.nfupt4.diligence.controller;

import org.nfupt4.diligence.common.HttpResponse;
import org.nfupt4.diligence.repository.entry.ClockRecord;
import org.nfupt4.diligence.service.ClockService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import java.math.BigDecimal;

@RestController
@RequestMapping("/api/v1/clock")
@RequiredArgsConstructor
@Slf4j
public class ClockController {

    private final ClockService clockService;

    @PostMapping("/record")
    @PreAuthorize("isAuthenticated()")
    public HttpResponse<ClockRecord> clock(
            @RequestAttribute Long employeeId,
            @RequestParam Integer clockType,
            @RequestParam BigDecimal longitude,
            @RequestParam BigDecimal latitude,
            @RequestParam(required = false) String location) {
        ClockRecord record = clockService.clock(employeeId, clockType, longitude, latitude, location);
        return HttpResponse.success(record);
    }

}