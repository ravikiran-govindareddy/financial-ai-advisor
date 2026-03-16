package com.ravifintech.financialai.domain;

public record CategorySpike(
        String category,
        double previousMonth,
        double currentMonth,
        double percentageIncrease
) {}