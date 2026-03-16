package com.ravifintech.financialai.domain;

import lombok.Builder;
import lombok.Data;

import java.util.Map;

@Data
@Builder
public class FinancialSummary {

    private double totalExpense;
    private Map<String, Double> categoryTotals;
    private double averageDailySpend;
    private double discretionaryRatio;
}