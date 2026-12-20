package com.devpulse.notification;

import com.devpulse.common.exception.ResourceNotFoundException;
import com.devpulse.endpoint.MonitoredEndpoint;
import com.devpulse.notification.dto.NotificationResponse;
import com.devpulse.notification.dto.NotificationType;
import com.devpulse.user.User;
import com.devpulse.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    public void createNotification(MonitoredEndpoint endpoint, NotificationType type) {

        Notification notification = new Notification();

        notification.setTitle(
                type == NotificationType.DOWN
                        ? "Endpoint indisponible"
                        : "Endpoint rétabli"
        );

        notification.setMessage(
                type == NotificationType.DOWN
                        ? endpoint.getName() + " est maintenant indisponible."
                        : endpoint.getName() + " est de nouveau disponible."
        );

        notification.setType(type);
        notification.setRead(false);
        notification.setUser(endpoint.getUser());
        notification.setEndpoint(endpoint);

        notificationRepository.save(notification);
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getUserNotifications(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé."));

        return notificationRepository
                .findByUserOrderByCreatedAtDesc(user)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public long getUnreadCount(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé."));

        return notificationRepository.countByUserAndReadFalse(user);
    }

    @Transactional
    public NotificationResponse updateReadNotification(Long id, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé."));

        Notification notification = notificationRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Notification non trouvée."));

        notification.setRead(true);

        Notification savedNotification = notificationRepository.save(notification);

        return toResponse(savedNotification);
    }

    private NotificationResponse toResponse(Notification notification) {
        return new NotificationResponse(
                notification.getId(),
                notification.getTitle(),
                notification.getMessage(),
                notification.getType(),
                notification.isRead(),
                notification.getCreatedAt(),
                notification.getEndpoint().getId(),
                notification.getEndpoint().getName()
        );
    }
}