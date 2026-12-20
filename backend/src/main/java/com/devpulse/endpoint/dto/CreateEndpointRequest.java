package com.devpulse.endpoint.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateEndpointRequest(

        @NotBlank
        @Size(min = 3, max = 50)
        String name,

        @NotBlank
        @Size(max = 255)
        String url
) {}