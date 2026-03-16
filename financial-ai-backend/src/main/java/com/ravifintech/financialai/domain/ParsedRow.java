package com.ravifintech.financialai.domain;

import java.time.LocalDate;

public record ParsedRow(
        LocalDate date,
        String narration,
        double amount,
        String month
) {}
