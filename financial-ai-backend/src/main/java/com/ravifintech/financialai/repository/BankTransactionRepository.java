package com.ravifintech.financialai.repository;

import com.ravifintech.financialai.domain.BankTransaction;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

@Repository
public interface BankTransactionRepository
        extends MongoRepository<BankTransaction, String> {

    /**
     * Fetch all transactions for a specific user
     */
    List<BankTransaction> findByUserId(String userId);

    /**
     * Fetch only the txnHash values for a user (for deduplication)
     */
    @Query(value = "{ 'userId': ?0 }", fields = "{ 'txnHash': 1 }")
    List<BankTransaction> findTxnHashesByUserId(String userId);

    /**
     * Fetch transactions by user and month (format: YYYY-MM)
     */
    List<BankTransaction> findByUserIdAndMonth(String userId, String month);

    /**
     * Fetch transactions by user and category
     */
    List<BankTransaction> findByUserIdAndCategory(String userId, String category);

    /**
     * Fetch transactions by user and date range
     */
    List<BankTransaction> findByUserIdAndDateBetween(
            String userId,
            LocalDate startDate,
            LocalDate endDate
    );

    /**
     * Fetch transactions by user, category, and month
     */
    List<BankTransaction> findByUserIdAndCategoryAndMonth(
            String userId,
            String category,
            String month
    );
}