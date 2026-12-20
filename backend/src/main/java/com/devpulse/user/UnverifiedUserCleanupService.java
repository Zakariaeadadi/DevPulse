package com.devpulse.user;

import com.devpulse.auth.VerificationTokenRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class UnverifiedUserCleanupService {

    private final UserRepository userRepository;

    public UnverifiedUserCleanupService(
            UserRepository userRepository,
            VerificationTokenRepository tokenRepository) {
        this.userRepository = userRepository;
    }

    @Transactional
    public void deleteExpiredUnverifiedUsers() {
        Instant limit = Instant.now().minus(48, ChronoUnit.HOURS);

        var users = userRepository.findByEmailVerifiedFalseAndCreatedAtBefore(limit);

        for (User user : users) {
            userRepository.delete(user);
        }
    }
}