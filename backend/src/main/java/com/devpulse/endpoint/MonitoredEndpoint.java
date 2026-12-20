package com.devpulse.endpoint;

import com.devpulse.monitoring.MonitoringResult;
import com.devpulse.notification.Notification;
import com.devpulse.user.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.util.List;

@Getter
@Setter
@Entity
@Table(name = "monitored_endpoints")
public class MonitoredEndpoint {

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    public MonitoredEndpoint() {}

    public MonitoredEndpoint(String name, String url, User user) {
        this.name = name;
        this.url = url;
        this.user = user;
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(nullable = false, length = 255)
    private String url;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @OneToMany(mappedBy = "endpoint", cascade = CascadeType.REMOVE, orphanRemoval = true)
    private List<MonitoringResult> monitoringResults;

    @OneToMany(mappedBy = "endpoint", cascade = CascadeType.REMOVE, orphanRemoval = true)
    private List<Notification> notifications;
}
