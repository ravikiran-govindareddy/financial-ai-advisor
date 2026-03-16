package com.ravifintech.financialai.controller;

import com.ravifintech.financialai.dto.UploadRecordResponse;
import com.ravifintech.financialai.domain.UploadRecord;
import com.ravifintech.financialai.repository.UploadRecordRepository;
import com.ravifintech.financialai.service.ingestion.StatementUploadService;
import com.ravifintech.financialai.util.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/statement")
@RequiredArgsConstructor
@Tag(name = "Statement Upload", description = "Upload bank statements (PDF or CSV) for AI analysis")
@SecurityRequirement(name = "Bearer Authentication")
public class StatementController {

    private final StatementUploadService uploadService;
    private final UploadRecordRepository uploadRecordRepository;

    @Operation(
            summary = "Upload a bank statement",
            description = "Accepts a PDF or CSV bank statement, parses transactions, categorises them using AI, stores them in MongoDB, and creates vector embeddings for semantic search. The userId is resolved from your JWT."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Statement processed successfully", content = @Content),
            @ApiResponse(responseCode = "400", description = "Unsupported file format or parsing error", content = @Content),
            @ApiResponse(responseCode = "401", description = "Missing or invalid JWT", content = @Content)
    })
    @PostMapping(value = "/upload", consumes = "multipart/form-data")
    public String upload(
            @Parameter(description = "Bank statement file (PDF or CSV)", required = true)
            @RequestParam MultipartFile file) {
        String userId = SecurityUtils.getCurrentUserId();
        uploadService.processFile(file, userId);
        return "Statement processed successfully";
    }

    @Operation(
            summary = "Get upload history",
            description = "Returns all past statement uploads for the authenticated user, ordered by most recent first."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Upload history returned successfully"),
            @ApiResponse(responseCode = "401", description = "Missing or invalid JWT", content = @Content)
    })
    @GetMapping("/history")
    public List<UploadRecordResponse> getUploadHistory() {
        String userId = SecurityUtils.getCurrentUserId();
        return uploadRecordRepository.findByUserIdOrderByUploadedAtDesc(userId)
                .stream()
                .map(r -> new UploadRecordResponse(
                        r.getId(), r.getFileName(), r.getUploadedAt(),
                        r.getTransactionCount(), r.getStatus()))
                .toList();
    }
}
