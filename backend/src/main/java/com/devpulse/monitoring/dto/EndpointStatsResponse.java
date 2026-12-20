package com.devpulse.monitoring.dto;

import java.time.Instant;

public record EndpointStatsResponse(
        Long endpointId,
        long totalChecks,
        long successfulChecks,
        long failedChecks,
        double uptimePercentage,
        double failureRate,
        Instant periodStart,
        Instant periodEnd
) {}
