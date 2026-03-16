package com.ravifintech.financialai.parser;

import com.ravifintech.financialai.domain.BankTransaction;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface StatementParser {

    boolean supports(MultipartFile file);

    List<BankTransaction> parse(MultipartFile file, String userId);
}