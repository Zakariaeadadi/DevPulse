package com.devpulse.monitoring;

import com.devpulse.endpoint.MonitoredEndpoint;
import com.devpulse.notification.NotificationService;
import com.devpulse.notification.dto.NotificationType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class MonitoringResultService {

    private final MonitoringResultRepository monitoringResultRepository;
    private final NotificationService notificationService;

    public MonitoringResultService(
            MonitoringResultRepository monitoringResultRepository,
            NotificationService notificationService) {
        this.monitoringResultRepository = monitoringResultRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public void saveResult(MonitoredEndpoint endpoint, MonitoringResult result) {

        Optional<MonitoringResult> previousResult =
                monitoringResultRepository.findFirstByEndpointOrderByCheckedAtDesc(endpoint);

        monitoringResultRepository.save(result);

        if (previousResult.isPresent()) {

            boolean previousSuccess = previousResult.get().isSuccess();
            boolean currentSuccess = result.isSuccess();

            if (previousSuccess && !currentSuccess) {
                notificationService.createNotification(endpoint, NotificationType.DOWN);

            } else if (!previousSuccess && currentSuccess) {
                notificationService.createNotification(endpoint, NotificationType.RECOVERED);
            }
        }
    }
}