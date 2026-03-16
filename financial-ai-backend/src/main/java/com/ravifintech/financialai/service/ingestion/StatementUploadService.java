package com.ravifintech.financialai.service.ingestion;

import com.ravifintech.financialai.parser.StatementParser;
import com.ravifintech.financialai.parser.StatementParserFactory;
import com.ravifintech.financialai.domain.BankTransaction;
import com.ravifintech.financialai.domain.UploadRecord;
import com.ravifintech.financialai.repository.BankTransactionRepository;
import com.ravifintech.financialai.repository.UploadRecordRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StatementUploadService {

    private static final Logger log =
            LoggerFactory.getLogger(StatementUploadService.class);

    private final StatementParserFactory parserFactory;
    private final TransactionNormalizer normalizer;
    private final BankTransactionRepository repository;
    private final UploadRecordRepository uploadRecordRepository;
    private final FinancialSummaryBuilder summaryBuilder;
    private final VectorIngestionService vectorService;

    public void processFile(MultipartFile file, String userId) {

        log.info("Starting statement processing for user: {}", userId);

        String fileName = file.getOriginalFilename();
        int savedCount = 0;

        try {
            // 1️⃣ Detect correct parser (CSV / PDF)
            StatementParser parser = parserFactory.getParser(file);

            // 2️⃣ Parse file into transactions
            List<BankTransaction> transactions =
                    parser.parse(file, userId);

            if (transactions.isEmpty()) {
                saveUploadRecord(userId, fileName, 0, "SUCCESS");
                return;
            }

            // 3️⃣ Normalize transactions (sets month + txnHash)
            List<BankTransaction> normalized =
                    transactions.stream()
                            .map(normalizer::normalize)
                            .toList();

            // 4️⃣ Deduplicate: fetch existing hashes for this user
            Set<String> existingHashes = repository.findTxnHashesByUserId(userId)
                    .stream()
                    .map(BankTransaction::getTxnHash)
                    .collect(Collectors.toSet());

            List<BankTransaction> newTransactions = normalized.stream()
                    .filter(txn -> !existingHashes.contains(txn.getTxnHash()))
                    .toList();

            if (newTransactions.isEmpty()) {
                log.info("No new transactions found — all records already exist for user: {}", userId);
                saveUploadRecord(userId, fileName, 0, "SUCCESS");
                return;
            }

            // 5️⃣ Save only new transactions into MongoDB
            repository.saveAll(newTransactions);
            savedCount = newTransactions.size();

            log.info("Saved {} new transactions to Mongo ({} duplicates skipped)",
                    savedCount, normalized.size() - savedCount);

            // 6️⃣ Group new transactions by month
            Map<String, List<BankTransaction>> byMonth =
                    newTransactions.stream()
                            .collect(Collectors.groupingBy(BankTransaction::getMonth));

            // 7️⃣ Build summary chunks + store embeddings (only for months with new data)
            byMonth.forEach((month, txns) -> {

                String summary =
                        summaryBuilder.buildMonthlySummary(month, txns);
                log.debug("Monthly summary for {}: {}", month, summary);

                vectorService.storeSummary(summary, userId, month);
            });

            saveUploadRecord(userId, fileName, savedCount, "SUCCESS");

        } catch (Exception e) {
            log.error("Statement processing failed for user {}: {}", userId, e.getMessage(), e);
            saveUploadRecord(userId, fileName, savedCount, "FAILED");
        }

        log.info("Vector summaries stored successfully");
    }

    private void saveUploadRecord(String userId, String fileName, int transactionCount, String status) {
        uploadRecordRepository.save(UploadRecord.builder()
                .userId(userId)
                .fileName(fileName != null ? fileName : "unknown")
                .uploadedAt(LocalDateTime.now())
                .transactionCount(transactionCount)
                .status(status)
                .build());
    }
}