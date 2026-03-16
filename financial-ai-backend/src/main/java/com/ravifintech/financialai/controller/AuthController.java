package com.ravifintech.financialai.controller;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.ravifintech.financialai.domain.User;
import com.ravifintech.financialai.dto.AuthRequest;
import com.ravifintech.financialai.dto.AuthResponse;
import com.ravifintech.financialai.service.auth.GoogleTokenVerifierService;
import com.ravifintech.financialai.service.auth.JwtService;
import com.ravifintech.financialai.service.auth.UserAuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Google OAuth2 authentication — no JWT required")
public class AuthController {

    private final GoogleTokenVerifierService googleTokenVerifier;
    private final UserAuthService userAuthService;
    private final JwtService jwtService;

    @Operation(
            summary = "Sign in with Google",
            description = "Verifies a Google ID token, creates or retrieves the user, and returns an application JWT for use on all other endpoints."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Authentication successful",
                    content = @Content(schema = @Schema(implementation = AuthResponse.class))),
            @ApiResponse(responseCode = "400", description = "Invalid or expired Google ID token", content = @Content),
            @ApiResponse(responseCode = "500", description = "Internal server error", content = @Content)
    })
    @PostMapping("/google")
    public AuthResponse authenticateWithGoogle(@Valid @RequestBody AuthRequest request) {
        GoogleIdToken.Payload payload = googleTokenVerifier.verify(request.getIdToken());

        String googleId = payload.getSubject();
        String email    = payload.getEmail();
        String name     = (String) payload.get("name");
        String picture  = (String) payload.get("picture");

        User user = userAuthService.findOrCreate(googleId, email, name, picture);
        String token = jwtService.generateToken(user.getId(), user.getEmail());

        return new AuthResponse(token, user.getId(), user.getEmail(), user.getName());
    }
}
