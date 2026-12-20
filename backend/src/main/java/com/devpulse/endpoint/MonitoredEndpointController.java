package com.devpulse.endpoint;

import com.devpulse.endpoint.dto.CreateEndpointRequest;
import com.devpulse.endpoint.dto.EndpointResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/endpoints")
public class MonitoredEndpointController {

    private final MonitoredEndpointService monitoredEndpointService;

    public MonitoredEndpointController(MonitoredEndpointService monitoredEndpointService) {
        this.monitoredEndpointService = monitoredEndpointService;
    }

    @PostMapping
    public ResponseEntity<EndpointResponse> createEndpoint(@Valid @RequestBody CreateEndpointRequest request, Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(monitoredEndpointService.createEndpoint(request.name(), request.url(), authentication.getName()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<EndpointResponse> updateEndpoint(@Valid @RequestBody CreateEndpointRequest request, @PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(monitoredEndpointService.updateEndpoint(id, request.name(), request.url(), authentication.getName()));
    }

    @GetMapping
    public ResponseEntity<List<EndpointResponse>> getMyEndpoints(Authentication authentication) {
        return ResponseEntity.ok(monitoredEndpointService.getMyEndpoints(authentication.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<EndpointResponse> getMyEndpointById(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(monitoredEndpointService.getMyEndpointById(id, authentication.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEndpoint(@PathVariable Long id, Authentication authentication) {
        monitoredEndpointService.deleteEndpoint(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
