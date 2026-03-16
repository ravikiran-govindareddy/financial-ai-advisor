package com.ravifintech.financialai.config;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.mongodb.atlas.MongoDBAtlasVectorStore;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.ai.embedding.EmbeddingModel;

import java.util.concurrent.Executor;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

@Configuration
public class AiConfig {

    @Bean
    public ChatClient chatClient(ChatClient.Builder builder) {
        return builder.build();
    }

    @Bean
    public VectorStore getVectorStore(MongoTemplate mongoTemplate,
                                   EmbeddingModel embeddingModel) {

        return MongoDBAtlasVectorStore.builder(mongoTemplate, embeddingModel)
                .collectionName("financial_vectors")
                .vectorIndexName("vector_index")
                .initializeSchema(false)   // IMPORTANT
                .build();
    }

    @Bean
    public Executor transactionExecutor() {

        return new ThreadPoolExecutor(
                1,
                5,
                60,
                TimeUnit.SECONDS,
                new LinkedBlockingQueue<>(500),
                new ThreadPoolExecutor.CallerRunsPolicy()
        );
    }
}