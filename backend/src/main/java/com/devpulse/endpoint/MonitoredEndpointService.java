package com.devpulse.endpoint;

import com.devpulse.common.exception.InvalidUrlException;
import com.devpulse.common.exception.ResourceNotFoundException;
import com.devpulse.endpoint.dto.EndpointResponse;
import com.devpulse.monitoring.MonitoringResultRepository;
import com.devpulse.url.UrlValidator;
import com.devpulse.user.User;
import com.devpulse.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MonitoredEndpointService {

    private final MonitoredEndpointRepository monitoredEndpointRepository;
    private final UserRepository userRepository;
    private final UrlValidator urlValidator;
    private final MonitoringResultRepository monitoringResultRepository;

    public MonitoredEndpointService(MonitoredEndpointRepository monitoredEndpointRepository, UserRepository userRepository, UrlValidator urlValidator, MonitoringResultRepository monitoringResultRepository) {
        this.monitoredEndpointRepository = monitoredEndpointRepository;
        this.userRepository = userRepository;
        this.urlValidator = urlValidator;
        this.monitoringResultRepository = monitoringResultRepository;
    }

    private User searchUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé."));
    }

    public EndpointResponse createEndpoint(String name, String url, String email) {

        if (!urlValidator.isValid(url)) {
            throw new InvalidUrlException("URL invalide ou non autorisée.");
        }

        User user = searchUserByEmail(email);

        MonitoredEndpoint monitoredEndpoint = new MonitoredEndpoint(name, url, user);
        MonitoredEndpoint savedEndpoint = monitoredEndpointRepository.save(monitoredEndpoint);
        return new EndpointResponse(
                savedEndpoint.getId(),
                savedEndpoint.getName(),
                savedEndpoint.getUrl(),
                savedEndpoint.getCreatedAt()
        );
    }

    public List<EndpointResponse> getMyEndpoints(String email) {

        User user = searchUserByEmail(email);

        List<MonitoredEndpoint> monitoredEndpointList =  monitoredEndpointRepository.findByUser(user);

        return monitoredEndpointList.stream()
                .map(endpoint -> new EndpointResponse(
                        endpoint.getId(),
                        endpoint.getName(),
                        endpoint.getUrl(),
                        endpoint.getCreatedAt()
                )).toList();
    }

    public EndpointResponse getMyEndpointById(Long id, String email) {

        User user = searchUserByEmail(email);
        Long userId = user.getId();

        MonitoredEndpoint monitoredEndpoint =  monitoredEndpointRepository.findByIdAndUser_Id(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("MonitoredEndpoint non trouvé."));

        return new EndpointResponse(
                monitoredEndpoint.getId(),
                monitoredEndpoint.getName(),
                monitoredEndpoint.getUrl(),
                monitoredEndpoint.getCreatedAt()
        );
    }

    @Transactional
    public EndpointResponse updateEndpoint(Long id, String name, String url, String email) {

        User user = searchUserByEmail(email);

        MonitoredEndpoint monitoredEndpoint = monitoredEndpointRepository
                .findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("MonitoredEndpoint non trouvé."));

        if (!urlValidator.isValid(url)) {
            throw new InvalidUrlException("URL invalide ou non autorisée.");
        }

        boolean urlChanged = !url.equals(monitoredEndpoint.getUrl());

        if (urlChanged) {
            monitoringResultRepository.deleteByEndpoint(monitoredEndpoint);
        }

        monitoredEndpoint.setName(name);
        monitoredEndpoint.setUrl(url);

        MonitoredEndpoint updatedEndpoint =
                monitoredEndpointRepository.save(monitoredEndpoint);

        return new EndpointResponse(
                updatedEndpoint.getId(),
                updatedEndpoint.getName(),
                updatedEndpoint.getUrl(),
                updatedEndpoint.getCreatedAt()
        );
    }

    @Transactional
    public void deleteEndpoint(Long id, String email) {

        User user = searchUserByEmail(email);

        MonitoredEndpoint endpoint = monitoredEndpointRepository.findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("MonitoredEndpoint non trouvé."));

        monitoringResultRepository.deleteByEndpoint(endpoint);

        monitoredEndpointRepository.delete(endpoint);
    }
}
