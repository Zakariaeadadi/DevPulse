package com.devpulse.monitoring;

import com.devpulse.endpoint.MonitoredEndpoint;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.time.Instant;
import java.util.Optional;

public interface MonitoringResultRepository extends JpaRepository<MonitoringResult, Long> {

    List<MonitoringResult> findByEndpoint(MonitoredEndpoint endpoint);
    List<MonitoringResult> findByEndpointOrderByCheckedAtDesc(MonitoredEndpoint endpoint);
    List<MonitoringResult> findByEndpointAndCheckedAtBetween(
            MonitoredEndpoint endpoint,
            Instant start,
            Instant end
    );
    Optional<MonitoringResult> findFirstByEndpointOrderByCheckedAtDesc(
            MonitoredEndpoint endpoint
    );
    void deleteByEndpoint(MonitoredEndpoint endpoint);
}
