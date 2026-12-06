package com.marketroad.soporte.config;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class OpenApiConfigTest {
    @Test
    void laEspecificacionDeclaraElEsquemaBearerJwt() {
        var api = new OpenApiConfig().openApi();
        assertEquals("Market-Road · Soporte-Api", api.getInfo().getTitle());
        assertEquals("JWT", api.getComponents().getSecuritySchemes().get("bearerAuth").getBearerFormat());
    }
}
