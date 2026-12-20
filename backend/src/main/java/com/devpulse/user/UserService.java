package com.devpulse.user;

import com.devpulse.auth.EmailService;
import com.devpulse.auth.VerificationToken;
import com.devpulse.auth.VerificationTokenRepository;
import com.devpulse.common.exception.DuplicateResourceException;
import com.devpulse.common.exception.ResourceNotFoundException;
import com.devpulse.user.dto.RegisterRequest;
import com.devpulse.user.dto.UserResponse;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final VerificationTokenRepository tokenRepository;
    private final EmailService emailService;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder, VerificationTokenRepository tokenRepository, EmailService emailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenRepository = tokenRepository;
        this.emailService = emailService;
    }

    private User findUser() {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public UserResponse register(RegisterRequest request) {

        if(userRepository.existsByEmail(request.email())) {
            throw new DuplicateResourceException("Email already exists");
        }
        if(userRepository.existsByUsername(request.username())) {
            throw new DuplicateResourceException("Username already exists");
        }

        User user = new User(
                request.username(),
                request.email(),
                passwordEncoder.encode(request.password())
        );

        User savedUser = userRepository.save(user);

        String token = java.util.UUID.randomUUID().toString();

        VerificationToken verificationToken = new VerificationToken(
                token,
                java.time.Instant.now().plusSeconds(24 * 60 * 60),
                savedUser
        );

        tokenRepository.save(verificationToken);

        emailService.sendVerificationEmail(savedUser.getEmail(), token);

        return new UserResponse(
                savedUser.getId(),
                savedUser.getUsername(),
                savedUser.getEmail(),
                savedUser.getCreatedAt(),
                savedUser.getPasswordHash() != null
        );
    }

    public UserResponse getCurrentUser() {

        User user = findUser();

        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getCreatedAt(),
                user.getPasswordHash() != null
        );
    }

    @Transactional
    public UserResponse updateUsername(String username) {

        User user = findUser();

        if (userRepository.existsByUsername(username)) {
            if (!user.getUsername().equals(username)) {
                throw new DuplicateResourceException("Username already exists");
            }
        }

        user.setUsername(username);

        User updatedUser = userRepository.save(user);

        return new UserResponse(
                updatedUser.getId(),
                updatedUser.getUsername(),
                updatedUser.getEmail(),
                updatedUser.getCreatedAt(),
                updatedUser.getPasswordHash() != null
        );
    }

    @Transactional
    public void deleteUser() {

        User user = findUser();

        userRepository.delete(user);
    }

    @Transactional
    public void changePassword(String currentPassword, String newPassword) {

        User user = findUser();

        if (user.getPasswordHash() == null) {
            throw new IllegalStateException(
                    "This account does not have a password. Use password reset instead."
            );
        }

        if (!passwordEncoder.matches(currentPassword, user.getPasswordHash())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }

        user.setPasswordHash(passwordEncoder.encode(newPassword));

        userRepository.save(user);
    }
}
