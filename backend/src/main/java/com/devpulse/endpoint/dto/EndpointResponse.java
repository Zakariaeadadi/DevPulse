package com.devpulse.endpoint.dto;

import java.time.Instant;

public record EndpointResponse(
        Long id,
        String name,
        String url,
        Instant createdAt
) {}