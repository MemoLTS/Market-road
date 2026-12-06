package com.marketroad.publication.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.util.ReflectionTestUtils;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.marketroad.publication.config.OpenApiConfig;

/** La documentación Swagger se consulta sin token, y el resto de la API sigue protegida. */
class SwaggerPublicoTest {

    private JwtAuthFilter filtro() {
        JwtAuthFilter f = new JwtAuthFilter();
        ReflectionTestUtils.setField(f, "mapper", new ObjectMapper());
        return f;
    }

    private MockHttpServletResponse llamar(String metodo, String ruta, MockFilterChain cadena) throws Exception {
        MockHttpServletResponse resp = new MockHttpServletResponse();
        filtro().doFilter(new MockHttpServletRequest(metodo, ruta), resp, cadena);
        return resp;
    }

    @Test
    void laInterfazYLaEspecificacionNoPidenToken() throws Exception {
        for (String ruta : new String[] {"/swagger-ui.html", "/swagger-ui/index.html", "/v3/api-docs", "/v3/api-docs/swagger-config"}) {
            MockFilterChain cadena = new MockFilterChain();
            MockHttpServletResponse r = llamar("GET", ruta, cadena);
            assertEquals(200, r.getStatus(), ruta);
            assertNotNull(cadena.getRequest(), ruta + " debe llegar al controlador");
        }
    }

    @Test
    void lasDemasRutasSiguenProtegidas() throws Exception {
        MockFilterChain cadena = new MockFilterChain();
        MockHttpServletResponse r = llamar("GET", "/api/v1/conversaciones", cadena);
        assertEquals(401, r.getStatus());
        assertTrue(cadena.getRequest() == null);
    }

    @Test
    void laEspecificacionDeclaraElEsquemaBearerJwt() {
        var api = new OpenApiConfig().openApi();
        assertEquals("Market-Road · Publication-Api", api.getInfo().getTitle());
        assertEquals("bearer", api.getComponents().getSecuritySchemes().get("bearerAuth").getScheme());
    }
}
