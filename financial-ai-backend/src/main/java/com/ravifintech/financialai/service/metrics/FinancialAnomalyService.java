package com.ravifintech.financialai.service.metrics;

import com.ravifintech.financialai.domain.BankTransaction;
import com.ravifintech.financialai.domain.FinancialAnomaly;
import com.ravifintech.financialai.repository.BankTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FinancialAnomalyService {

    private final BankTransactionRepository repository;

    public List<FinancialAnomaly> detect(String userId) {

        List<BankTransaction> transactions =
                repository.findByUserId(userId);

        if (transactions.isEmpty()) {
            return List.of();
        }

        double avg = transactions.stream()
                .mapToDouble(BankTransaction::getAmount)
                .average()
                .orElse(0);

        List<FinancialAnomaly> anomalies = new ArrayList<>();

        for (BankTransaction txn : transactions) {

            if (txn.getAmount() > avg * 3) {

                anomalies.add(
                        new FinancialAnomaly(
                                "HIGH_TRANSACTION",
                                "Unusually large spending at "
                                        + txn.getDescription(),
                                txn.getAmount()
                        )
                );
            }
        }

        return anomalies;
    }
}