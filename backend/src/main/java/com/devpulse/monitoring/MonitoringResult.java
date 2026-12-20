package com.devpulse.monitoring;

import com.devpulse.endpoint.MonitoredEndpoint;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;


@Entity
@Table(name = "monitoring_results")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MonitoringResult {

    @PrePersist
    protected void onCreate() {
        if (checkedAt == null) {
            checkedAt = Instant.now();
        }
    }


    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer statusCode;

    @Column(nullable = false)
    private Long responseTime;
    private boolean success;
    private Instant checkedAt;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "endpoint_id", nullable = false)
    private MonitoredEndpoint endpoint;

}
