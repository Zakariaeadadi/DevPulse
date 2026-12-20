package com.devpulse.endpoint;

import com.devpulse.user.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MonitoredEndpointRepository extends JpaRepository<MonitoredEndpoint, Long> {

    List<MonitoredEndpoint> findByUser(User user);
    Optional<MonitoredEndpoint> findByIdAndUser_Id(Long id, Long userId);}
