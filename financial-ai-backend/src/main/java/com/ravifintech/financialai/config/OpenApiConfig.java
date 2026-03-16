package com.ravifintech.financialai.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

    private static final String BEARER_AUTH = "Bearer Authentication";

    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
                .info(apiInfo())
                .servers(List.of(
                        new Server().url("http://localhost:8080/financialai").description("Local Development Server")
                ))
                .addSecurityItem(new SecurityRequirement().addList(BEARER_AUTH))
                .components(new Components()
                        .addSecuritySchemes(BEARER_AUTH, jwtSecurityScheme())
                );
    }

    private Info apiInfo() {
        return new Info()
                .title("FinancialAI API")
                .description("""
                        ## AI-Powered Financial Advisor Backend

                        This API provides endpoints for:
                        - **Authentication** via Google OAuth2 (no token required)
                        - **Financial Advisory** — ask AI questions about your finances
                        - **Statement Upload** — upload PDF/CSV bank statements for analysis
                        - **Profile Management** — manage your personal financial profile

                        ### Authentication
                        1. Call `POST /auth/google` with your Google ID token to receive a JWT.
                        2. Click **Authorize** above and enter: `<your-jwt-token>`.
                        3. All protected endpoints will automatically include the token.
                        """)
                .version("1.0.0")
                .contact(new Contact()
                        .name("RaviFintech")
                        .email("support@ravifintech.com"))
                .license(new License()
                        .name("MIT License")
                        .url("https://opensource.org/licenses/MIT"));
    }

    private SecurityScheme jwtSecurityScheme() {
        return new SecurityScheme()
                .type(SecurityScheme.Type.HTTP)
                .scheme("bearer")
                .bearerFormat("JWT")
                .name(BEARER_AUTH)
                .description("Enter the JWT token obtained from POST /auth/google");
    }
}
