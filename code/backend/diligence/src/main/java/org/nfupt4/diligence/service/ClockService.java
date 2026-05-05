package org.nfupt4.diligence.service;

import org.nfupt4.diligence.repository.entry.ClockRecord;
import java.math.BigDecimal;

public interface ClockService {

    ClockRecord clock(Long employeeId, Integer clockType, BigDecimal longitude, BigDecimal latitude, String location);

}