package com.ravifintech.financialai.service.chat;

import com.ravifintech.financialai.domain.ChatHistory;
import com.ravifintech.financialai.dto.ChatHistoryResponse;
import com.ravifintech.financialai.repository.ChatHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatHistoryService {

    private final ChatHistoryRepository chatHistoryRepository;

    public void save(String userId, String role, String content) {
        ChatHistory entry = ChatHistory.builder()
                .userId(userId)
                .role(role)
                .content(content)
                .timestamp(LocalDateTime.now())
                .build();
        chatHistoryRepository.save(entry);
    }

    public List<ChatHistoryResponse> getHistory(String userId) {
        return chatHistoryRepository.findByUserIdOrderByTimestampAsc(userId)
                .stream()
                .map(h -> new ChatHistoryResponse(h.getId(), h.getRole(), h.getContent(), h.getTimestamp()))
                .toList();
    }

    public void deleteHistory(String userId) {
        chatHistoryRepository.deleteByUserId(userId);
    }
}
