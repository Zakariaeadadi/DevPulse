package com.devpulse.auth;

import com.devpulse.common.exception.DuplicateResourceException;
import com.devpulse.user.User;
import com.devpulse.user.UserRepository;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class GoogleAccountService {

    private final UserRepository userRepository;

    public GoogleAccountService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional
    public User findOrCreate(OidcUser googleUser) {

        String googleId = googleUser.getSubject();
        String email = googleUser.getAttribute("email");

        Object verifiedClaim = googleUser.getAttribute("email_verified");
        boolean emailVerified = Boolean.parseBoolean(String.valueOf(verifiedClaim));

        if (email == null || !emailVerified) {
            throw new IllegalStateException("Google email is not verified");
        }

        var existingGoogleUser = userRepository.findByGoogleId(googleId);

        if (existingGoogleUser.isPresent()) {
            return existingGoogleUser.get();
        }

        if (userRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("An account already exists with this email. Sign in normally first.");
        }

        String name = googleUser.getAttribute("name");

        String username = generateUsername(
                name != null ? name : email.substring(0, email.indexOf('@'))
        );

        User user = new User(username, email, null);
        user.setGoogleId(googleId);
        user.setEmailVerified(true);

        return userRepository.save(user);
    }

    private String generateUsername(String value) {

        String base = value
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9_]", "");

        if (base.isBlank()) {
            base = "googleuser";
        }

        base = base.substring(0, Math.min(base.length(), 40));

        String username = base;
        int suffix = 1;

        while (userRepository.existsByUsername(username)) {
            username = base + suffix++;
        }

        return username;
    }
}
