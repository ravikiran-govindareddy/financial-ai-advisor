package com.ravifintech.financialai.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "user_profiles")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfile {

    @Id
    private String id;

    @Indexed(unique = true)
    private String userId;

    private String age;
    private String occupation;
    private String monthlyIncome;
    private String currency;
    private String financialGoals;
    private String riskAppetite;
    private LocalDateTime updatedAt;
}
