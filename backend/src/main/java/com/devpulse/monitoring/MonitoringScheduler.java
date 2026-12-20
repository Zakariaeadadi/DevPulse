package com.devpulse.monitoring;

import com.devpulse.endpoint.MonitoredEndpoint;
import com.devpulse.endpoint.MonitoredEndpointRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class MonitoringScheduler {

    private final MonitoringService monitoringService;
    private final MonitoredEndpointRepository monitoredEndpointRepository;

    public MonitoringScheduler(MonitoringService monitoringService, MonitoredEndpointRepository monitoredEndpointRepository) {
        this.monitoringService = monitoringService;
        this.monitoredEndpointRepository = monitoredEndpointRepository;
    }

    @Scheduled(fixedDelay = 60000)
    public void checkEndpoints() {

        List<MonitoredEndpoint> monitoredEndpointList = monitoredEndpointRepository.findAll();

        for (MonitoredEndpoint monitoredEndpoint : monitoredEndpointList) {
            monitoringService.checkEndpoint(monitoredEndpoint);
        }
    }
}