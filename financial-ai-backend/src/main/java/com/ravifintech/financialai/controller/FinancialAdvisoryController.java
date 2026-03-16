package com.ravifintech.financialai.controller;

import com.ravifintech.financialai.dto.AdvisoryResponse;
import com.ravifintech.financialai.dto.ChatHistoryResponse;
import com.ravifintech.financialai.requestbody.AdvisoryRequestBody;
import com.ravifintech.financialai.service.advisory.FinancialAdvisoryService;
import com.ravifintech.financialai.service.chat.ChatHistoryService;
import com.ravifintech.financialai.util.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

import java.util.List;

@RestController
@RequestMapping("/advisory")
@RequiredArgsConstructor
@Tag(name = "Financial Advisory", description = "Ask AI questions about your personal finances using RAG over your uploaded statements")
@SecurityRequirement(name = "Bearer Authentication")
public class FinancialAdvisoryController {

    private final FinancialAdvisoryService advisoryService;
    private final ChatHistoryService chatHistoryService;

    @Operation(
            summary = "Ask the AI financial advisor",
            description = "Sends a financial question to the AI. Saves both the question and answer to chat history. userId is resolved automatically from your JWT."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "AI response generated successfully",
                    content = @Content(schema = @Schema(implementation = AdvisoryResponse.class))),
            @ApiResponse(responseCode = "400", description = "Non-financial question rejected", content = @Content),
            @ApiResponse(responseCode = "401", description = "Missing or invalid JWT", content = @Content)
    })
    @PostMapping
    public AdvisoryResponse ask(@Valid @RequestBody AdvisoryRequestBody advisoryRequestBody) {
        String userId = SecurityUtils.getCurrentUserId();
        String question = advisoryRequestBody.getQuestion();

        String answer = advisoryService.ask(question, userId);

        chatHistoryService.save(userId, "USER", question);
        chatHistoryService.save(userId, "AI", answer);

        return new AdvisoryResponse(answer);
    }

    @Operation(
            summary = "Ask the AI financial advisor (streaming)",
            description = "Same as POST /advisory but streams the response token by token using Server-Sent Events. Saves the full response to chat history once the stream completes."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Streamed AI response"),
            @ApiResponse(responseCode = "401", description = "Missing or invalid JWT", content = @Content)
    })
    @PostMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<String> askStream(@Valid @RequestBody AdvisoryRequestBody advisoryRequestBody) {
        String userId = SecurityUtils.getCurrentUserId();
        String question = advisoryRequestBody.getQuestion();

        chatHistoryService.save(userId, "USER", question);

        StringBuilder fullResponse = new StringBuilder();
        return advisoryService.askStream(question, userId)
                .doOnNext(fullResponse::append)
                .doOnComplete(() -> chatHistoryService.save(userId, "AI", fullResponse.toString()));
    }

    @Operation(
            summary = "Get chat history",
            description = "Returns all saved chat messages for the authenticated user in chronological order."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Chat history returned successfully"),
            @ApiResponse(responseCode = "401", description = "Missing or invalid JWT", content = @Content)
    })
    @GetMapping("/history")
    public List<ChatHistoryResponse> getHistory() {
        String userId = SecurityUtils.getCurrentUserId();
        return chatHistoryService.getHistory(userId);
    }

    @Operation(
            summary = "Clear chat history",
            description = "Permanently deletes all chat history for the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Chat history cleared successfully"),
            @ApiResponse(responseCode = "401", description = "Missing or invalid JWT", content = @Content)
    })
    @DeleteMapping("/history")
    public void clearHistory() {
        String userId = SecurityUtils.getCurrentUserId();
        chatHistoryService.deleteHistory(userId);
    }
}
