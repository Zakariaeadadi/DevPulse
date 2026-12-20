package com.devpulse.auth.dto;

import com.devpulse.user.dto.UserResponse;

public record LoginResponse(
        String token,
        String tokenType,
        UserResponse user
) {}
