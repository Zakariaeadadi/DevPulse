package com.devpulse.security;

import com.devpulse.auth.GoogleAccountService;
import com.devpulse.auth.OAuth2CodeService;
import com.devpulse.auth.dto.LoginResponse;
import com.devpulse.user.User;
import com.devpulse.user.dto.UserResponse;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
public class GoogleOAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final GoogleAccountService googleAccountService;
    private final OAuth2CodeService codeService;
    private final JwtService jwtService;
    private final String frontendUrl;

    public GoogleOAuth2SuccessHandler(
            GoogleAccountService googleAccountService,
            OAuth2CodeService codeService,
            JwtService jwtService,
            @Value("${app.frontend-url:http://localhost:5173}")
            String frontendUrl) {

        this.googleAccountService = googleAccountService;
        this.codeService = codeService;
        this.jwtService = jwtService;
        this.frontendUrl = frontendUrl;
    }

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) throws IOException, ServletException {

        try {
            OidcUser googleUser = (OidcUser) authentication.getPrincipal();

            User user = googleAccountService.findOrCreate(googleUser);

            String token = jwtService.generateToken(user.getEmail());

            UserResponse userResponse = new UserResponse(
                    user.getId(),
                    user.getUsername(),
                    user.getEmail(),
                    user.getCreatedAt(),
                    user.getPasswordHash() != null
            );

            LoginResponse loginResponse =
                    new LoginResponse(token, "Bearer", userResponse);

            String code = codeService.createCode(loginResponse);

            response.sendRedirect(
                    frontendUrl + "/oauth2/callback?code=" + code
            );

        } catch (Exception exception) {
            response.sendRedirect(frontendUrl + "/login?googleError=true");
        }
    }
}
