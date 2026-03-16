package com.ravifintech.financialai.service.ingestion;

import com.ravifintech.financialai.domain.BankTransaction;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class VectorIngestionService {

    private final VectorStore vectorStore;

    public void storeSummary(String chunk,
                             String userId,
                             String month) {

        Document doc = new Document(
                chunk,
                Map.of(
                        "userId", userId,
                        "month", month
                )
        );

        vectorStore.add(List.of(doc));
    }

    public void storeTransactionText(String text) {
        Document document = new Document(text);
        vectorStore.add(List.of(document));
    }

    public void storeSummaryChunk(String chunkText) {
        Document doc = new Document(chunkText);
        vectorStore.add(List.of(doc));
    }



    public void storeTransactions(List<BankTransaction> transactions) {

        String chunk = transactions.stream()
                .map(txn -> String.format(
                        "Date: %s | Desc: %s | Category: %s | Amount: %.2f",
                        txn.getDate(),
                        txn.getDescription(),
                        txn.getCategory(),
                        txn.getAmount()))
                .reduce("", (a, b) -> a + "\n" + b);

        vectorStore.add(List.of(new org.springframework.ai.document.Document(chunk)));
    }
}