package com.ravifintech.financialai.dto;

import java.time.LocalDateTime;

public record ChatHistoryResponse(
        String id,
        String role,
        String content,
        LocalDateTime timestamp
) {}
