package com.devpulse.notification.dto;

import java.time.Instant;

public record NotificationResponse(
        Long id,
        String title,
        String message,
        NotificationType type,
        boolean read,
        Instant createdAt,
        Long endpointId,
        String endpointName
) {
}