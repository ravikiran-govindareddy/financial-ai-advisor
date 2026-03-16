package com.ravifintech.financialai.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Schema(description = "Request body to create or update the user's financial profile")
public class UserProfileRequest {

    @Size(max = 3, message = "Age must not exceed 3 characters")
    @Pattern(regexp = "^\\d{0,3}$", message = "Age must be a numeric value")
    @Schema(description = "User's age", example = "28")
    private String age;

    @Size(max = 100, message = "Occupation must not exceed 100 characters")
    @Schema(description = "User's occupation", example = "Software Engineer")
    private String occupation;

    @Size(max = 20, message = "Monthly income must not exceed 20 characters")
    @Pattern(regexp = "^\\d{0,20}$", message = "Monthly income must be a numeric value")
    @Schema(description = "Monthly income amount", example = "80000")
    private String monthlyIncome;

    @Size(max = 10, message = "Currency code must not exceed 10 characters")
    @Schema(description = "Preferred currency code", example = "INR",
            allowableValues = {"INR", "USD", "EUR", "GBP", "AED", "SGD"})
    private String currency;

    @Size(max = 500, message = "Financial goals must not exceed 500 characters")
    @Schema(description = "Financial goals in plain text",
            example = "Save for a house, build an emergency fund")
    private String financialGoals;

    @Size(max = 10, message = "Risk appetite must not exceed 10 characters")
    @Schema(description = "Investment risk appetite", example = "Medium",
            allowableValues = {"Low", "Medium", "High"})
    private String riskAppetite;
}
