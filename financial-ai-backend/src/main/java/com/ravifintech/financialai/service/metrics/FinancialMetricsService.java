package com.ravifintech.financialai.service.metrics;

import com.ravifintech.financialai.domain.BankTransaction;
import com.ravifintech.financialai.repository.BankTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FinancialMetricsService {

    private final BankTransactionRepository repository;

    public FinancialSummary calculate(String userId) {

        List<BankTransaction> transactions =
                repository.findByUserId(userId);

        double totalExpense = transactions.stream()
                .mapToDouble(BankTransaction::getAmount)
                .sum();

        Map<String, Double> categoryTotals =
                transactions.stream()
                        .collect(Collectors.groupingBy(
                                BankTransaction::getCategory,
                                Collectors.summingDouble(BankTransaction::getAmount)
                        ));

        long uniqueDays = transactions.stream()
                .map(BankTransaction::getDate)
                .distinct()
                .count();

        double avgDaily = totalExpense / Math.max(uniqueDays, 1);

        return new FinancialSummary(
                totalExpense,
                avgDaily,
                categoryTotals
        );
    }

    public record FinancialSummary(
            double totalExpense,
            double averageDailySpend,
            Map<String, Double> categoryTotals
    ) {}
}