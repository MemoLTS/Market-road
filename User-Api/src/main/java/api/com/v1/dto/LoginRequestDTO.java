package api.com.v1.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record LoginRequestDTO(

        @NotBlank(message = "El correo es obligatorio")
        @Email(message = "El correo debe ser válido")
        @Schema(description = "Correo de la cuenta", example = "vendedor.prueba@marketroad.local")
        String correo,

        @NotBlank(message = "La contraseña es obligatoria")
        @Schema(description = "Contraseña de la cuenta", example = "Prueba12345")
        String contrasena,

        @Pattern(regexp = "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$",
                message = "El identificador del dispositivo no es válido")
        @Schema(description = "UUID del dispositivo (opcional)", example = "3f2b8c1e-5a4d-4e6f-9b7a-1c2d3e4f5a6b")
        String dispositivoId
) {
}
