package com.devpulse.monitoring;

import com.devpulse.monitoring.dto.EndpointStatsResponse;
import com.devpulse.monitoring.dto.MonitoringResultResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/endpoints")
public class MonitoringController {

    private final MonitoringService monitoringService;

    public MonitoringController(MonitoringService monitoringService) {
        this.monitoringService = monitoringService;
    }

    @GetMapping("/{id}/history")
    public ResponseEntity<List<MonitoringResultResponse>> history(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(monitoringService.history(id, authentication.getName()));
    }

    @GetMapping("/{id}/stats")
    public ResponseEntity<EndpointStatsResponse> statistic(
            @PathVariable Long id,
            Authentication authentication,
            @RequestParam Instant start,
            @RequestParam Instant end
    ) {
        return ResponseEntity.ok(monitoringService.statistic(id, authentication.getName(), start, end));
    }

    @GetMapping("/{id}/latest")
    public ResponseEntity<MonitoringResultResponse> latestResult(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(monitoringService.latestResult(id, authentication.getName()));
    }
}
