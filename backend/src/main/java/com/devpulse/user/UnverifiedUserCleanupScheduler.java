package com.devpulse.user;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class UnverifiedUserCleanupScheduler {

    private final UnverifiedUserCleanupService cleanupService;

    public UnverifiedUserCleanupScheduler(UnverifiedUserCleanupService cleanupService) {
        this.cleanupService = cleanupService;
    }

    @Scheduled(fixedRate = 60 * 60 * 1000)
    public void scheduledCleanup() {
        cleanupService.deleteExpiredUnverifiedUsers();
    }
}