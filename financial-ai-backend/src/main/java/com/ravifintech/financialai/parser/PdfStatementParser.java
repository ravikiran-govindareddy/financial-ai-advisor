package com.ravifintech.financialai.parser;

import com.ravifintech.financialai.domain.BankTransaction;
import com.ravifintech.financialai.service.ai.TransactionCategorizationService;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executor;
import java.util.regex.*;
import com.ravifintech.financialai.domain.ParsedRow;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Component
@RequiredArgsConstructor
public class PdfStatementParser implements StatementParser {

    private static final Logger log = LoggerFactory.getLogger(PdfStatementParser.class);

    private final TransactionCategorizationService categorizationService;
    private final ConcurrentHashMap<String, String> categoryCache =
            new ConcurrentHashMap<>();
    private final Executor transactionExecutor;

    private static final DateTimeFormatter DATE_FORMAT =
            DateTimeFormatter.ofPattern("dd/MM/yy");

    @Override
    public boolean supports(MultipartFile file) {
        String filename = file.getOriginalFilename();
        if (filename == null || !filename.toLowerCase().endsWith(".pdf")) return false;
        String contentType = file.getContentType();
        return "application/pdf".equalsIgnoreCase(contentType);
    }

    @Override
    public List<BankTransaction> parse(MultipartFile file, String userId) {

        List<ParsedRow> parsedRows = new ArrayList<>();

        try (PDDocument document = Loader.loadPDF(file.getBytes())) {

            String text = new PDFTextStripper().getText(document);

            Pattern pattern = Pattern.compile(
                    "(\\d{2}/\\d{2}/\\d{2})\\s+(.+?)\\s+(\\d{2}/\\d{2}/\\d{2})\\s+(\\d{1,3}(?:,\\d{3})*\\.\\d{2})?\\s*(\\d{1,3}(?:,\\d{3})*\\.\\d{2})",
                    Pattern.MULTILINE
            );

            Matcher matcher = pattern.matcher(text);

            while (matcher.find()) {

                LocalDate date =
                        LocalDate.parse(matcher.group(1), DATE_FORMAT);

                String narration = matcher.group(2);

                double amount = 0;

                String withdrawal = matcher.group(4);
                String deposit = matcher.group(5);

                if (withdrawal != null) {
                    amount = Double.parseDouble(withdrawal.replace(",", ""));
                } else if (deposit != null) {
                    amount = Double.parseDouble(deposit.replace(",", ""));
                }

                String month = date.getYear() + "-" +
                        String.format("%02d", date.getMonthValue());

                parsedRows.add(new ParsedRow(date, narration, amount, month));
            }

        } catch (Exception e) {
            log.error("PDF parsing failed: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to parse PDF. Please ensure it is a valid HDFC statement.", e);
        }

        List<CompletableFuture<BankTransaction>> futures =
                parsedRows.stream()
                        .map(row -> CompletableFuture.supplyAsync(() -> {

                            try {
                                Thread.sleep(100);
                            } catch (InterruptedException e) {
                                throw new RuntimeException(e);
                            }
                            String narration = row.narration();

                            String category = categoryCache.computeIfAbsent(
                                    narration,
                                    key -> categorizationService.categorize(key)
                            );

                            return BankTransaction.builder()
                                    .userId(userId)
                                    .date(row.date())
                                    .description(narration)
                                    .amount(row.amount())
                                    .month(row.month())
                                    .category(category)
                                    .build();

                        }, transactionExecutor))
                        .toList();

        return futures.stream()
                .map(CompletableFuture::join)
                .toList();
    }
}
