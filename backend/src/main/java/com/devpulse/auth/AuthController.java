package com.devpulse.auth;

import com.devpulse.auth.dto.LoginRequest;
import com.devpulse.auth.dto.LoginResponse;
import com.devpulse.user.UserService;
import com.devpulse.user.dto.RegisterRequest;
import com.devpulse.user.dto.UserResponse;
import com.devpulse.auth.dto.ForgotPasswordRequest;
import com.devpulse.auth.dto.ResetPasswordRequest;
import com.devpulse.auth.dto.ChangePasswordRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final AuthService authService;
    private final VerificationService verificationService;
    private final PasswordResetService passwordResetService;

    public AuthController(UserService userService, AuthService authService, VerificationService verificationService, PasswordResetService passwordResetService) {
        this.userService = userService;
        this.authService = authService;
        this.verificationService = verificationService;
        this.passwordResetService = passwordResetService;
    }

    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(userService.register(request));
    }


    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {

        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/verify-email")
    public ResponseEntity<String> verifyEmail(@RequestParam String token) {

        verificationService.verifyEmail(token);

        return ResponseEntity.ok("Email verified successfully");
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<String> resendVerificationEmail(@RequestParam String email) {

        verificationService.resendVerificationEmail(email);

        return ResponseEntity.ok("Verification email sent successfully");
    }


    @PostMapping("/forgot-password")
    public ResponseEntity<String> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {

        passwordResetService.forgotPassword(request.email());

        return ResponseEntity.ok("If an account exists for this email, a reset link has been sent."
        );
    }

    @PostMapping("/reset-password")
    public ResponseEntity<String> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {

        passwordResetService.resetPassword(request.token(), request.newPassword()
        );

        return ResponseEntity.ok("Password reset successfully");
    }

    @PostMapping("/change-password")
    public ResponseEntity<String> changePassword(@Valid @RequestBody ChangePasswordRequest request) {

        userService.changePassword(request.currentPassword(), request.newPassword()
        );

        return ResponseEntity.ok("Password changed successfully");
    }
}
