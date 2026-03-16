package com.ravifintech.financialai.domain;

public record FinancialAnomaly(
        String type,
        String description,
        double amount
) {
}