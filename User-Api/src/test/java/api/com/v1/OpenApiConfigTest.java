package api.com.v1;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

import api.com.v1.config.OpenApiConfig;

class OpenApiConfigTest {
    @Test
    void laEspecificacionDeclaraElEsquemaBearerJwt() {
        var api = new OpenApiConfig().openApi();
        assertEquals("Market-Road · User-Api", api.getInfo().getTitle());
        assertEquals("JWT", api.getComponents().getSecuritySchemes().get("bearerAuth").getBearerFormat());
    }
}
