package com.ravifintech.financialai.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "User's saved financial profile")
public class UserProfileResponse {

    @Schema(description = "User's age", example = "28")
    private String age;

    @Schema(description = "User's occupation", example = "Software Engineer")
    private String occupation;

    @Schema(description = "Monthly income amount", example = "80000")
    private String monthlyIncome;

    @Schema(description = "Preferred currency code", example = "INR")
    private String currency;

    @Schema(description = "Financial goals", example = "Save for a house, build an emergency fund")
    private String financialGoals;

    @Schema(description = "Investment risk appetite", example = "Medium")
    private String riskAppetite;

    @Schema(description = "Timestamp of the last profile update")
    private LocalDateTime updatedAt;
}
