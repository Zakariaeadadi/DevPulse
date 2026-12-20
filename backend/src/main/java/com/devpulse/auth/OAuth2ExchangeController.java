package com.devpulse.auth;

import com.devpulse.auth.dto.LoginResponse;
import com.devpulse.auth.dto.OAuth2ExchangeRequest;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth/oauth2")
public class OAuth2ExchangeController {

    private final OAuth2CodeService codeService;

    public OAuth2ExchangeController(OAuth2CodeService codeService) {
        this.codeService = codeService;
    }

    @PostMapping("/exchange")
    public ResponseEntity<LoginResponse> exchange(@Valid @RequestBody OAuth2ExchangeRequest request) {

        LoginResponse response = codeService.consumeCode(request.code());

        if (response == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        return ResponseEntity.ok(response);
    }
}
