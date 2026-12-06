package com.marketroad.soporte.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Documentación OpenAPI/Swagger del servicio. Interfaz en http://localhost:8086/swagger-ui.html y
 * especificación en /v3/api-docs. Para probar rutas protegidas: iniciar sesión en User-Api
 * (POST /api/v1/auth/login), copiar el token y pegarlo en el botón "Authorize".
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI openApi() {
        return new OpenAPI()
                .info(new Info().title("Market-Road · Soporte-Api").version("1.0.0").description("Tickets de soporte de usuarios y panel del equipo de soporte. Cuentas de prueba: vendedor.prueba@marketroad.local / comprador.prueba@marketroad.local (contraseña Prueba12345) y el superusuario admin@marketroad.local (Admin12345). Pasos: 1) POST /api/v1/auth/login en User-Api (ya viene con datos de ejemplo), 2) copiar el campo token, 3) pegarlo en Authorize."))
                .components(new Components().addSecuritySchemes("bearerAuth",
                        new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")
                                .description("Token de una persona usuaria (login en User-Api). Sirve para los tickets y para /panel/auth/sso."))
                        .addSecuritySchemes("tokenPersonal",
                        new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")
                                .description("Token del equipo de soporte (POST /api/v1/soporte/panel/auth/login o /sso). Solo para /soporte/panel/**.")))
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth"));
    }
}
