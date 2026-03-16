package com.ravifintech.financialai.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
@Schema(description = "Request body for Google OAuth authentication")
public class AuthRequest {

    @NotBlank(message = "Google ID token must not be blank")
    @Schema(description = "Google ID token (JWT) obtained from the Google Sign-In flow", required = true,
            example = "eyJhbGciOiJSUzI1NiIsImtpZCI6...")
    private String idToken;
}
