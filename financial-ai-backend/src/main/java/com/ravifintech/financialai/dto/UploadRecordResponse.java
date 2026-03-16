package com.ravifintech.financialai.dto;

import java.time.LocalDateTime;

public record UploadRecordResponse(
        String id,
        String fileName,
        LocalDateTime uploadedAt,
        int transactionCount,
        String status
) {}
