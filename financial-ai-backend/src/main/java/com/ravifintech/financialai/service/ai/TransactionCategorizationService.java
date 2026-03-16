package com.ravifintech.financialai.service.ai;

import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class TransactionCategorizationService {

    private final ChatClient chatClient;

    public String categorize(String description) {

        String prompt = """
                Categorize the following bank transaction.
                
                Transaction: %s

                Choose ONLY one category from this list:

                GROCERIES
                FOOD
                RESTAURANT
                CAFES
                FOOD_DELIVERY
                SHOPPING
                ONLINE_SHOPPING
                ELECTRONICS
                CLOTHING
                TRANSPORT
                FUEL
                RIDE_SHARING
                PUBLIC_TRANSPORT
                ENTERTAINMENT
                STREAMING
                GAMING
                SUBSCRIPTION
                RENT
                UTILITIES
                HEALTH
                PHARMACY
                FITNESS
                EDUCATION
                TRAVEL
                HOTELS
                BANK_FEES
                CREDIT_CARD_PAYMENT
                SAVINGS
                INVESTMENT
                LOAN_PAYMENT
                EMI
                UPI_TRANSFER
                BANK_TRANSFER
                P2P_TRANSFER
                DONATION
                CASH_WITHDRAWAL
                REFUND
                OTHER
                Respond with ONLY the category name.
                """.formatted(description);

        String response = chatClient.prompt()
                .user(prompt)
                .call()
                .content();

        return response.trim();
    }
}