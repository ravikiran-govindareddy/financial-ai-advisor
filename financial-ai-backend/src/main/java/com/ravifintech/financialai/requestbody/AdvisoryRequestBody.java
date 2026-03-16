package com.ravifintech.financialai.requestbody;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Schema(description = "Request body for asking the AI financial advisor a question")
public class AdvisoryRequestBody {

    @NotBlank(message = "Question must not be blank")
    @Size(max = 2000, message = "Question must not exceed 2000 characters")
    @Schema(description = "Your financial question in plain English", required = true,
            example = "How much did I spend on food this month?")
    private String question;
}
