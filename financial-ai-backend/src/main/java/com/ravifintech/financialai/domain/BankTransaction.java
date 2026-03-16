package com.ravifintech.financialai.domain;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "bank_transactions")
public class BankTransaction {

    @Id
    private String id;

    private String userId;
    private LocalDate date;
    private String description;
    private String category;
    private Double amount;
    private String month;

    @Indexed(unique = true)
    private String txnHash;
}