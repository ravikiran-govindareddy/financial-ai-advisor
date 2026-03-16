package com.ravifintech.financialai.service.ingestion;

import com.ravifintech.financialai.domain.BankTransaction;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

@Component
public class TransactionNormalizer {

    public BankTransaction normalize(BankTransaction txn) {

        if (txn.getAmount() == null) {
            throw new RuntimeException("Amount cannot be null");
        }

        txn.setDescription(txn.getDescription().trim());

        txn.setMonth(
                txn.getDate().getYear() + "-" +
                        String.format("%02d", txn.getDate().getMonthValue())
        );

        txn.setTxnHash(computeHash(txn));

        return txn;
    }

    private String computeHash(BankTransaction txn) {
        String raw = txn.getUserId() + "|" + txn.getDate() + "|" +
                     txn.getDescription().toLowerCase() + "|" + txn.getAmount();
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] bytes = digest.digest(raw.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder();
            for (byte b : bytes) hex.append(String.format("%02x", b));
            return hex.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 not available", e);
        }
    }
}