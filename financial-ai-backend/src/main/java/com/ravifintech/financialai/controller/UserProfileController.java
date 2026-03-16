package com.ravifintech.financialai.controller;

import com.ravifintech.financialai.dto.UserProfileRequest;
import com.ravifintech.financialai.dto.UserProfileResponse;
import com.ravifintech.financialai.service.profile.UserProfileService;
import com.ravifintech.financialai.util.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/profile")
@RequiredArgsConstructor
@Tag(name = "User Profile", description = "Manage your personal financial profiles (age, income, goals, risk appetite)")
@SecurityRequirement(name = "Bearer Authentication")
public class UserProfileController {

    private final UserProfileService profileService;

    @Operation(
            summary = "Get my profiles",
            description = "Returns the authenticated user's financial profiles. Returns 204 No Content if no profiles has been saved yet."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Profiles found",
                    content = @Content(schema = @Schema(implementation = UserProfileResponse.class))),
            @ApiResponse(responseCode = "204", description = "No profile saved yet", content = @Content),
            @ApiResponse(responseCode = "401", description = "Missing or invalid JWT", content = @Content)
    })
    @GetMapping
    public ResponseEntity<UserProfileResponse> getProfile() {
        String userId = SecurityUtils.getCurrentUserId();
        return profileService.getByUserId(userId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build());
    }

    @Operation(
            summary = "Save / update my profile",
            description = "Creates or updates the authenticated user's financial profile. Uses upsert — safe to call multiple times."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Profile saved successfully",
                    content = @Content(schema = @Schema(implementation = UserProfileResponse.class))),
            @ApiResponse(responseCode = "401", description = "Missing or invalid JWT", content = @Content)
    })
    @PostMapping
    public UserProfileResponse saveProfile(@Valid @RequestBody UserProfileRequest request) {
        String userId = SecurityUtils.getCurrentUserId();
        return profileService.save(userId, request);
    }
}
