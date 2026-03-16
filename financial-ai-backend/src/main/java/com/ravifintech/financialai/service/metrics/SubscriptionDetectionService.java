package com.ravifintech.financialai.service.metrics;

import com.ravifintech.financialai.domain.BankTransaction;
import com.ravifintech.financialai.domain.RecurringSubscription;
import com.ravifintech.financialai.repository.BankTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SubscriptionDetectionService {

    private final BankTransactionRepository repository;

    public List<RecurringSubscription> detect(String userId) {

        List<BankTransaction> transactions =
                repository.findByUserId(userId);

        Map<String, List<BankTransaction>> grouped =
                transactions.stream()
                        .collect(Collectors.groupingBy(
                                t -> t.getDescription() + "_" + t.getAmount()
                        ));

        List<RecurringSubscription> subscriptions = new ArrayList<>();

        for (List<BankTransaction> group : grouped.values()) {

            if (group.size() >= 3) {

                BankTransaction txn = group.get(0);

                subscriptions.add(
                        new RecurringSubscription(
                                txn.getDescription(),
                                txn.getAmount(),
                                group.size()
                        )
                );
            }
        }

        return subscriptions;
    }
}