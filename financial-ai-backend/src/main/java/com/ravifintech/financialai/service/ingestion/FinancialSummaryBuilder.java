package com.ravifintech.financialai.service.ingestion;

import com.ravifintech.financialai.domain.BankTransaction;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
public class FinancialSummaryBuilder {

    public String buildMonthlySummary(String month,
                                      List<BankTransaction> transactions) {

        Map<String, Double> categoryTotals =
                transactions.stream()
                        .collect(Collectors.groupingBy(
                                BankTransaction::getCategory,
                                Collectors.summingDouble(BankTransaction::getAmount)
                        ));

        double total = categoryTotals.values()
                .stream().mapToDouble(Double::doubleValue).sum();

        StringBuilder sb = new StringBuilder();
        sb.append("Month: ").append(month).append("\n");
        sb.append("Total Expense: ").append(total).append("\n");

        categoryTotals.forEach((cat, amt) ->
                sb.append(cat).append(": ").append(amt).append("\n")
        );

        return sb.toString();
    }
}