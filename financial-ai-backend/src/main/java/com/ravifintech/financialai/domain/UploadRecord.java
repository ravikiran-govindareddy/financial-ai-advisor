package com.ravifintech.financialai.domain;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "upload_records")
public class UploadRecord {

    @Id
    private String id;

    @Indexed
    private String userId;

    private String fileName;
    private LocalDateTime uploadedAt;
    private int transactionCount;
    private String status;     // "SUCCESS" or "FAILED"
}
