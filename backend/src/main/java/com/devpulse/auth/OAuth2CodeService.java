package com.devpulse.auth;

import com.devpulse.auth.dto.LoginResponse;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OAuth2CodeService {

    private record StoredLogin(LoginResponse response, Instant expiresAt) {}

    private final ConcurrentHashMap<String, StoredLogin> codes = new ConcurrentHashMap<>();

    public String createCode(LoginResponse response) {

        String code = UUID.randomUUID().toString();

        codes.put(
                code,
                new StoredLogin(response, Instant.now().plusSeconds(60))
        );

        return code;
    }

    public LoginResponse consumeCode(String code) {

        StoredLogin stored = codes.remove(code);

        if (stored == null || Instant.now().isAfter(stored.expiresAt())) {
            return null;
        }

        return stored.response();
    }
}
