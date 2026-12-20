package com.devpulse.monitoring;

import com.devpulse.common.exception.ResourceNotFoundException;
import com.devpulse.endpoint.MonitoredEndpoint;
import com.devpulse.endpoint.MonitoredEndpointRepository;
import com.devpulse.monitoring.dto.EndpointStatsResponse;
import com.devpulse.monitoring.dto.MonitoringResultResponse;
import com.devpulse.notification.NotificationService;
import com.devpulse.user.User;
import com.devpulse.user.UserRepository;
import com.devpulse.common.exception.InvalidPeriodException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Slf4j
@Service
public class MonitoringService {

    private final HttpClient httpClient;
    private final MonitoringResultRepository monitoringResultRepository;
    private final MonitoredEndpointRepository monitoredEndpointRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final MonitoringResultService monitoringResultService;
    private static final Logger logger = LoggerFactory.getLogger(MonitoringService.class);

    public MonitoringService(MonitoringResultRepository monitoringResultRepository, MonitoredEndpointRepository monitoredEndpointRepository, UserRepository userRepository, NotificationService notificationService, MonitoringResultService monitoringResultService) {
        this.monitoringResultRepository = monitoringResultRepository;
        this.monitoredEndpointRepository = monitoredEndpointRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.monitoringResultService = monitoringResultService;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .followRedirects(HttpClient.Redirect.NEVER)
                .build();
    }

    public MonitoringResult checkEndpoint(MonitoredEndpoint endpoint) {

        MonitoringResult result = new MonitoringResult();

        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(endpoint.getUrl()))
                    .timeout(Duration.ofSeconds(5))
                    .GET()
                    .build();

            long startTime = System.nanoTime();

            HttpResponse<Void> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.discarding()
            );

            long responseTime = (System.nanoTime() - startTime) / 1_000_000;

            result.setStatusCode(response.statusCode());
            result.setResponseTime(responseTime);
            result.setSuccess(response.statusCode() >= 200
                    && response.statusCode() < 400);

        } catch (Exception e) {
            logger.warn("Monitoring failed for endpoint: {}", endpoint.getUrl(), e);

            result.setStatusCode(null);
            result.setResponseTime(-1L);
            result.setSuccess(false);
        }

        result.setEndpoint(endpoint);

        monitoringResultService.saveResult(endpoint, result);

        return result;
    }

    public List<MonitoringResultResponse> history(Long endpointId, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé."));

        Long userId = user.getId();

        MonitoredEndpoint monitoredEndpoint =  monitoredEndpointRepository.findByIdAndUser_Id(endpointId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("MonitoredEndpoint non trouvé."));

        List<MonitoringResult> monitoredEndpointList =  monitoringResultRepository.findByEndpointOrderByCheckedAtDesc(monitoredEndpoint);

        return monitoredEndpointList.stream()
                .map(endpoint -> new MonitoringResultResponse(
                        endpoint.getId(),
                        endpoint.getStatusCode(),
                        endpoint.getResponseTime(),
                        endpoint.isSuccess(),
                        endpoint.getCheckedAt()
                )).toList();
    }

    public EndpointStatsResponse statistic(
            Long endpointId,
            String email,
            Instant start,
            Instant end
    ) {
        // 1. Vérifier les paramètres
        if (start == null || end == null) {
            throw new InvalidPeriodException("Les dates de début et de fin sont obligatoires.");
        }

        // 2. Vérifier l'ordre des dates
        if (!start.isBefore(end)) {
            throw new InvalidPeriodException("La date de début doit être antérieure à la date de fin.");
        }

        // 3. Vérifier que la date de fin n'est pas dans le futur
        Instant now = Instant.now();

        if (end.isAfter(now)) {
            throw new InvalidPeriodException("La date de fin ne peut pas être dans le futur.");
        }

        // 4. Vérifier que la période ne dépasse pas 30 jours
        Duration period = Duration.between(start, end);

        if (period.compareTo(Duration.ofDays(30)) > 0) {
            throw new InvalidPeriodException("La période demandée ne peut pas dépasser 30 jours.");
        }

        // 5. Récupérer l'utilisateur
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé."));

        // 6. Vérifier que l'endpoint appartient à l'utilisateur
        MonitoredEndpoint endpoint =
                monitoredEndpointRepository.findByIdAndUser_Id(endpointId, user.getId())
                        .orElseThrow(() -> new ResourceNotFoundException("MonitoredEndpoint non trouvé."));

        // 7. Récupérer les résultats de la période
        List<MonitoringResult> results =
                monitoringResultRepository.findByEndpointAndCheckedAtBetween(endpoint, start, end);

        // 8. Calculer les statistiques
        long totalChecks = results.size();

        long successfulChecks = results.stream()
                .filter(MonitoringResult::isSuccess)
                .count();

        long failedChecks = results.stream()
                .filter(result -> !result.isSuccess())
                .count();

        // 9. Calculer les pourcentages
        double uptimePercentage = totalChecks == 0
                ? 0.0
                : (double) successfulChecks / totalChecks * 100;

        double failureRate = totalChecks == 0
                ? 0.0
                : (double) failedChecks / totalChecks * 100;

        // 10. Retourner le DTO
        return new EndpointStatsResponse(
                endpoint.getId(),
                totalChecks,
                successfulChecks,
                failedChecks,
                uptimePercentage,
                failureRate,
                start,
                end
        );
    }

    public MonitoringResultResponse latestResult(Long endpointId, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé."));

        MonitoredEndpoint endpoint =
                monitoredEndpointRepository.findByIdAndUser_Id(endpointId, user.getId())
                        .orElseThrow(() -> new ResourceNotFoundException("MonitoredEndpoint non trouvé."));

        return monitoringResultRepository
                .findFirstByEndpointOrderByCheckedAtDesc(endpoint)
                .map(result -> new MonitoringResultResponse(
                        result.getId(),
                        result.getStatusCode(),
                        result.getResponseTime(),
                        result.isSuccess(),
                        result.getCheckedAt()
                ))
                .orElse(null);
    }
}