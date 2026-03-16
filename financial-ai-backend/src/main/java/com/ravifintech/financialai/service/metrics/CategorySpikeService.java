package com.ravifintech.financialai.service.metrics;

import com.ravifintech.financialai.domain.BankTransaction;
import com.ravifintech.financialai.domain.CategorySpike;
import com.ravifintech.financialai.repository.BankTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategorySpikeService {

    private final BankTransactionRepository repository;

    public List<CategorySpike> detect(String userId) {

        List<BankTransaction> transactions =
                repository.findByUserId(userId);

        if (transactions.isEmpty()) {
            return List.of();
        }

        YearMonth currentMonth = YearMonth.now();
        YearMonth previousMonth = currentMonth.minusMonths(1);

        Map<String, Double> currentTotals =
                transactions.stream()
                        .filter(t -> YearMonth.from(t.getDate()).equals(currentMonth))
                        .collect(Collectors.groupingBy(
                                BankTransaction::getCategory,
                                Collectors.summingDouble(BankTransaction::getAmount)
                        ));

        Map<String, Double> previousTotals =
                transactions.stream()
                        .filter(t -> YearMonth.from(t.getDate()).equals(previousMonth))
                        .collect(Collectors.groupingBy(
                                BankTransaction::getCategory,
                                Collectors.summingDouble(BankTransaction::getAmount)
                        ));

        List<CategorySpike> spikes = new ArrayList<>();

        for (String category : currentTotals.keySet()) {

            double current = currentTotals.getOrDefault(category, 0.0);
            double previous = previousTotals.getOrDefault(category, 0.0);

            if (previous == 0) {
                continue;
            }

            double increase =
                    ((current - previous) / previous) * 100;

            if (increase > 40) {

                spikes.add(new CategorySpike(
                        category,
                        previous,
                        current,
                        increase
                ));
            }
        }

        return spikes;
    }
}