package com.devpulse.auth;

import com.devpulse.common.exception.EmailAlreadyVerifiedException;
import com.devpulse.common.exception.ExpiredVerificationTokenException;
import com.devpulse.common.exception.InvalidVerificationTokenException;
import com.devpulse.common.exception.ResourceNotFoundException;
import com.devpulse.user.User;
import com.devpulse.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
public class VerificationService {

    private final VerificationTokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    public VerificationService(VerificationTokenRepository tokenRepository, UserRepository userRepository, EmailService emailService) {
        this.tokenRepository = tokenRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    @Transactional
    public void verifyEmail(String token) {

        VerificationToken verificationToken = tokenRepository.findByToken(token)
                .orElseThrow(InvalidVerificationTokenException::new);

        if (verificationToken.getExpiryDate().isBefore(Instant.now())) {
            throw new ExpiredVerificationTokenException();
        }

        User user = verificationToken.getUser();
        user.setEmailVerified(true);
        user.setVerificationToken(null);

        userRepository.save(user);
        tokenRepository.delete(verificationToken);
    }

    @Transactional
    public void resendVerificationEmail(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.isEmailVerified()) {
            throw new EmailAlreadyVerifiedException();
        }

        tokenRepository.deleteByUserId(user.getId());
        tokenRepository.flush();

        String token = java.util.UUID.randomUUID().toString();

        VerificationToken verificationToken = new VerificationToken(
                token,
                Instant.now().plusSeconds(24 * 60 * 60),
                user
        );

        tokenRepository.save(verificationToken);

        emailService.sendVerificationEmail(user.getEmail(), token);
    }
}