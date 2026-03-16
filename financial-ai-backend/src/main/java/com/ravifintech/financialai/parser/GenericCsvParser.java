package com.ravifintech.financialai.parser;

import com.ravifintech.financialai.domain.BankTransaction;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

@Component
public class GenericCsvParser implements StatementParser {

    private static final Logger log = LoggerFactory.getLogger(GenericCsvParser.class);

    private static final List<String> ALLOWED_MIME_TYPES = List.of(
            "text/csv", "application/vnd.ms-excel", "text/plain"
    );

    @Override
    public boolean supports(MultipartFile file) {
        String filename = file.getOriginalFilename();
        if (filename == null) return false;
        if (!filename.toLowerCase().endsWith(".csv")) return false;
        String contentType = file.getContentType();
        return contentType != null && ALLOWED_MIME_TYPES.contains(contentType.toLowerCase());
    }

    @Override
    public List<BankTransaction> parse(MultipartFile file, String userId) {

        List<BankTransaction> transactions = new ArrayList<>();

        try (Scanner scanner = new Scanner(file.getInputStream())) {

            if (!scanner.hasNextLine()) return transactions;
            scanner.nextLine(); // skip header

            int lineNumber = 1;
            while (scanner.hasNextLine()) {
                lineNumber++;
                String line = scanner.nextLine().trim();
                if (line.isEmpty()) continue;

                String[] parts = line.split(",");
                if (parts.length < 3) {
                    log.warn("CSV line {} has fewer than 3 columns — skipping", lineNumber);
                    continue;
                }

                LocalDate date;
                double amount;
                try {
                    date = LocalDate.parse(parts[0].trim());
                    amount = Double.parseDouble(parts[2].trim());
                } catch (Exception e) {
                    log.warn("CSV line {} has invalid date or amount — skipping", lineNumber);
                    continue;
                }

                String description = parts[1].trim();
                String month = date.getYear() + "-" + String.format("%02d", date.getMonthValue());

                transactions.add(BankTransaction.builder()
                        .userId(userId)
                        .date(date)
                        .description(description)
                        .category("Uncategorized")
                        .amount(amount)
                        .month(month)
                        .build());
            }

        } catch (Exception e) {
            log.error("CSV parsing failed: {}", e.getMessage(), e);
            throw new RuntimeException("CSV parsing failed. Please check the file format.", e);
        }

        return transactions;
    }
}
