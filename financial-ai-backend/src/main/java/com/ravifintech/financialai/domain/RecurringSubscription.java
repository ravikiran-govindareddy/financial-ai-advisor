package com.ravifintech.financialai.domain;

public record RecurringSubscription(
        String merchant,
        double amount,
        int occurrences
) {}
