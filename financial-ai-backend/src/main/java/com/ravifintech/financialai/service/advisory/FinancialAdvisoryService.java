package com.ravifintech.financialai.service.advisory;

import com.ravifintech.financialai.domain.CategorySpike;
import com.ravifintech.financialai.domain.FinancialAnomaly;
import com.ravifintech.financialai.domain.RecurringSubscription;
import com.ravifintech.financialai.service.metrics.CategorySpikeService;
import com.ravifintech.financialai.service.metrics.FinancialAnomalyService;
import com.ravifintech.financialai.service.metrics.FinancialMetricsService;
import com.ravifintech.financialai.service.metrics.SubscriptionDetectionService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FinancialAdvisoryService {

    private static final Logger log = LoggerFactory.getLogger(FinancialAdvisoryService.class);

    private final ChatClient chatClient;
    private final VectorStore vectorStore;
    private final FinancialMetricsService metricsService;
    private final FinancialAnomalyService anomalyService;
    private final CategorySpikeService spikeService;
    private final SubscriptionDetectionService subscriptionService;

    public String ask(String question, String userId) {
        try {
            if (!isFinancialQuestion(question)) {
                return "I'm your personal financial advisor. Ask me about your spending, transactions, or savings.";
            }
            String prompt = buildAdvisoryPrompt(question, userId);
            return chatClient.prompt()
                    .system(SYSTEM_PROMPT)
                    .user(prompt)
                    .call()
                    .content();
        } catch (Exception e) {
            log.error("Error processing advisory request for user {}: {}", userId, e.getMessage(), e);
            throw new RuntimeException("Failed to process advisory request.", e);
        }
    }

    public Flux<String> askStream(String question, String userId) {
        if (!isFinancialQuestion(question)) {
            return Flux.just("I'm your personal financial advisor. Ask me about your spending, transactions, or savings.");
        }
        String prompt = buildAdvisoryPrompt(question, userId);
        return chatClient.prompt()
                .system(SYSTEM_PROMPT)
                .user(prompt)
                .stream()
                .content();
    }

    // ──────────────────────────────────────────────────────────────
    // Shared helpers
    // ──────────────────────────────────────────────────────────────

    private String buildAdvisoryPrompt(String question, String userId) {
        // Validate userId first to prevent filter expression injection
        if (userId == null || !userId.matches("^[a-zA-Z0-9_\\-]{1,128}$")) {
            throw new IllegalArgumentException("Invalid user identifier.");
        }

        var metrics = metricsService.calculate(userId);

        List<FinancialAnomaly> anomalies = anomalyService.detect(userId);
        List<CategorySpike> spikes = spikeService.detect(userId);
        List<RecurringSubscription> subscriptions = subscriptionService.detect(userId);

        List<Document> docs = vectorStore.similaritySearch(
                SearchRequest.builder()
                        .query(question)
                        .topK(3)
                        .filterExpression("userId == '" + userId + "'")
                        .build()
        );

        String context = docs.stream()
                .map(Document::getText)
                .reduce("", (a, b) -> a + "\n" + b);

        String anomalyText = anomalies.stream()
                .map(a -> a.type() + ": " + a.description())
                .reduce("", (a, b) -> a + "\n" + b);

        String spikeText = spikes.stream()
                .map(s -> "Category spike in " + s.category() +
                        " (" + String.format("%.2f", s.percentageIncrease()) + "% increase)")
                .reduce("", (a, b) -> a + "\n" + b);

        String subscriptionText = subscriptions.stream()
                .map(s -> "Recurring payment detected: "
                        + s.merchant()
                        + " ₹" + s.amount()
                        + " (" + s.occurrences() + " times)")
                .reduce("", (a, b) -> a + "\n" + b);

        return buildPrompt(question, metrics, anomalyText, spikeText, subscriptionText, context);
    }

    private String buildPrompt(String question,
                               FinancialMetricsService.FinancialSummary metrics,
                               String anomalies,
                               String spikeText,
                               String subscriptionText,
                               String context) {
        return """
                Question: %s

                Financial Metrics:
                Total Expense: %.2f
                Average Daily Spend: %.2f
                Category Totals: %s

                Financial Anomalies:
                %s

                Category Spikes:
                %s

                Recurring Subscriptions:
                %s

                Relevant Context:
                %s
                """.formatted(
                question,
                metrics.totalExpense(),
                metrics.averageDailySpend(),
                metrics.categoryTotals(),
                anomalies,
                spikeText,
                subscriptionText,
                context
        );
    }

    private boolean isFinancialQuestion(String question) {
        String q = question.toLowerCase();
        return q.contains("spend") ||
                q.contains("expense") ||
                q.contains("money") ||
                q.contains("budget") ||
                q.contains("saving") ||
                q.contains("finance") ||
                q.contains("cost") ||
                q.contains("amount") ||
                q.contains("bank") ||
                q.contains("statement") ||
                q.contains("transaction") ||
                q.contains("category") ||
                q.contains("income") ||
                q.contains("investment") ||
                q.contains("loan") ||
                q.contains("subscription") ||
                q.contains("payment") ||
                q.contains("purchase") ||
                q.contains("transfer") ||
                q.contains("withdraw") ||
                q.contains("deposit") ||
                q.contains("balance");
    }

    private static final String SYSTEM_PROMPT = """
            You are a personal financial advisor.
            All currency values are in Indian Rupees (₹).
            Only answer financial questions related to the user's transactions.
            """;
}
