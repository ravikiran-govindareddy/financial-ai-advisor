package com.ravifintech.financialai.repository;

import com.ravifintech.financialai.domain.ChatHistory;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatHistoryRepository extends MongoRepository<ChatHistory, String> {

    List<ChatHistory> findByUserIdOrderByTimestampAsc(String userId);

    void deleteByUserId(String userId);
}
