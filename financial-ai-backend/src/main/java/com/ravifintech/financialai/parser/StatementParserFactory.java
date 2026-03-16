package com.ravifintech.financialai.parser;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Component
@RequiredArgsConstructor
public class StatementParserFactory {

    private final List<StatementParser> parsers;

    public StatementParser getParser(MultipartFile file) {
        return parsers.stream()
                .filter(parser -> parser.supports(file))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Unsupported file format"));
    }
}