
package com.devpulse.auth;

import com.devpulse.auth.dto.LoginRequest;
import com.devpulse.auth.dto.LoginResponse;
import com.devpulse.common.exception.EmailNotVerifiedException;
import com.devpulse.common.exception.InvalidCredentialsException;
import com.devpulse.security.JwtService;
import com.devpulse.user.User;
import com.devpulse.user.UserRepository;

import com.devpulse.user.dto.UserResponse;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;


@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public LoginResponse login(LoginRequest request) {

        User user = userRepository.findByEmail(request.email())
                .orElseThrow(InvalidCredentialsException::new);

        if (!user.isEmailVerified()) {
            throw new EmailNotVerifiedException();
        }

        if (user.getPasswordHash() == null ||
                !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new InvalidCredentialsException();
        }

        String token = jwtService.generateToken(user.getEmail());

        UserResponse userResponse = new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getCreatedAt(),
                user.getPasswordHash() != null
        );

        return new LoginResponse(token, "Bearer", userResponse);
    }
}