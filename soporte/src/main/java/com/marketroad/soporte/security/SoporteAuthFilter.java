package com.marketroad.soporte.security;

import java.io.IOException;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.marketroad.soporte.model.PersonalSoporte;
import com.marketroad.soporte.repository.PersonalSoporteRepository;

import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpFilter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
@Order(1)
public class SoporteAuthFilter extends HttpFilter {
    private static final String BASE = "/api/v1/soporte";
    private static final String PANEL = BASE + "/panel/";
    /** Entrada al panel con el token de la persona usuaria (superusuario): se valida con JWT_SECRET, no con el del personal. */
    static final String SSO = PANEL + "auth/sso";

    @Autowired
    private JwtUsuarioUtil jwtUsuario;
    @Autowired
    private JwtPersonalUtil jwtPersonal;
    @Autowired
    private PersonalSoporteRepository personalRepository;
    @Autowired
    private ObjectMapper mapper;
    @Autowired(required = false)
    private VerificadorCuenta verificador;

    @Override
    protected void doFilter(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        String path = request.getRequestURI();
        if ("OPTIONS".equalsIgnoreCase(request.getMethod()) || !path.startsWith(BASE) || esPublica(request)) {
            chain.doFilter(request, response);
            return;
        }
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            noAutorizado(response, "Debes iniciar sesión para acceder a este recurso");
            return;
        }
        String token = limpiarToken(header.substring(7));
        // La autenticación va en su propio try: así un error de un controlador nunca se
        // confunde con un token inválido.
        try {
            if (path.startsWith(PANEL) && !path.equals(SSO)) {
                Long personalId = jwtPersonal.obtenerPersonalId(token);
                Optional<PersonalSoporte> personal = personalRepository.findById(personalId);
                if (personal.isEmpty() || !personal.get().isActivo()) {
                    noAutorizado(response, "Tu cuenta de soporte no está activa");
                    return;
                }
                PersonalSoporte p = personal.get();
                request.setAttribute(IdentidadPersonal.ATRIBUTO,
                        new IdentidadPersonal(p.getId(), p.getNombre(), p.getRol()));
            } else {
                IdentidadUsuario identidad = jwtUsuario.obtenerIdentidad(token);
                // Una cuenta deshabilitada SÍ puede usar el soporte (es su único canal); una eliminada ya no existe.
                if (verificador != null && verificador.consultar(identidad.usuarioId(), token) == VerificadorCuenta.Estado.ELIMINADA) {
                    noAutorizado(response, "Tu cuenta ya no existe");
                    return;
                }
                request.setAttribute(IdentidadUsuario.ATRIBUTO, identidad);
            }
        } catch (JwtException | IllegalArgumentException ex) {
            noAutorizado(response, "Tu sesión no es válida o expiró, inicia sesión nuevamente");
            return;
        }
        chain.doFilter(request, response);
    }

    private boolean esPublica(HttpServletRequest request) {
        String path = request.getRequestURI();
        String method = request.getMethod();
        return ("GET".equalsIgnoreCase(method) && path.equals(BASE + "/categorias"))
                || ("POST".equalsIgnoreCase(method) && path.equals(PANEL + "auth/login"));
    }

    private void noAutorizado(HttpServletResponse response, String mensaje) throws IOException {
        response.setStatus(401);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write(mapper.writeValueAsString(Map.of("mensaje", mensaje)));
    }

    /** Quita un "Bearer " repetido o comillas: Swagger UI antepone "Bearer " solo, y es común pegarlo también en el token. */
    static String limpiarToken(String token) {
        String t = token.trim();
        while (t.regionMatches(true, 0, "Bearer ", 0, 7) || t.startsWith("\"")) {
            t = t.regionMatches(true, 0, "Bearer ", 0, 7) ? t.substring(7).trim() : t.replace("\"", "").trim();
        }
        return t;
    }
}
