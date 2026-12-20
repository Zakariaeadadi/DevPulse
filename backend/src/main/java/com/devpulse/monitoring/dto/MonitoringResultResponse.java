package com.devpulse.monitoring.dto;

import java.time.Instant;

public record MonitoringResultResponse(
        Long id,
        Integer statusCode,
        Long responseTime,
        boolean success,
        Instant checkedAt
) {}
