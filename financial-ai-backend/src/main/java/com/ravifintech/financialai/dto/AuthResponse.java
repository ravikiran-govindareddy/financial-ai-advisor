package com.ravifintech.financialai.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
@Schema(description = "Authentication response containing the application JWT and user details")
public class AuthResponse {

    @Schema(description = "Application JWT — use this as a Bearer token on all protected endpoints",
            example = "eyJhbGciOiJIUzI1NiJ9...")
    private String token;

    @Schema(description = "Internal MongoDB user ID", example = "64f2a3b1c9e77e001234abcd")
    private String userId;

    @Schema(description = "User's Google email address", example = "john.doe@gmail.com")
    private String email;

    @Schema(description = "User's display name from Google", example = "John Doe")
    private String name;
}
