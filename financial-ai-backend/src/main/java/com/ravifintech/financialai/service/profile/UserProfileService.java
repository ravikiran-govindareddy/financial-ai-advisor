package com.ravifintech.financialai.service.profile;

import com.ravifintech.financialai.domain.UserProfile;
import com.ravifintech.financialai.dto.UserProfileRequest;
import com.ravifintech.financialai.dto.UserProfileResponse;
import com.ravifintech.financialai.repository.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserProfileService {

    private final UserProfileRepository repository;

    public UserProfileResponse save(String userId, UserProfileRequest request) {
        UserProfile profile = repository.findByUserId(userId)
                .orElse(UserProfile.builder().userId(userId).build());

        profile.setAge(request.getAge());
        profile.setOccupation(request.getOccupation());
        profile.setMonthlyIncome(request.getMonthlyIncome());
        profile.setCurrency(request.getCurrency());
        profile.setFinancialGoals(request.getFinancialGoals());
        profile.setRiskAppetite(request.getRiskAppetite());
        profile.setUpdatedAt(LocalDateTime.now());

        UserProfile saved = repository.save(profile);
        return toResponse(saved);
    }

    public Optional<UserProfileResponse> getByUserId(String userId) {
        return repository.findByUserId(userId).map(this::toResponse);
    }

    private UserProfileResponse toResponse(UserProfile profile) {
        return UserProfileResponse.builder()
                .age(profile.getAge())
                .occupation(profile.getOccupation())
                .monthlyIncome(profile.getMonthlyIncome())
                .currency(profile.getCurrency())
                .financialGoals(profile.getFinancialGoals())
                .riskAppetite(profile.getRiskAppetite())
                .updatedAt(profile.getUpdatedAt())
                .build();
    }
}
