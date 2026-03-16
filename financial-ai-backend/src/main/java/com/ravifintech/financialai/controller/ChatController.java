package com.ravifintech.financialai.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@Tag(name = "General Chat", description = "Direct OpenAI chat without financial context — useful for general queries")
@SecurityRequirement(name = "Bearer Authentication")
class ChatController {

    private final ChatClient chatClient;

    public ChatController(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    @Operation(
            summary = "General AI chat",
            description = "Sends a free-form message directly to OpenAI without any financial context or RAG. Use /advisory for finance-specific questions."
    )
    @ApiResponse(responseCode = "200", description = "AI response",
            content = @Content(schema = @Schema(type = "string", example = "The stock market refers to...")))
    @GetMapping("/chat")
    public String chat(
            @Parameter(description = "Any message or question", example = "What is compound interest?")
            @RequestParam("message") String message) {
        return chatClient.prompt(message).call().content();
    }
}
