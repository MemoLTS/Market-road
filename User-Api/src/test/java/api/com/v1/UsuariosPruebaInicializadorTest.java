package api.com.v1;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import api.com.v1.config.UsuariosPruebaInicializador;
import api.com.v1.model.Rol;
import api.com.v1.model.Usuario;
import api.com.v1.repository.UsuarioRepository;

class UsuariosPruebaInicializadorTest {

    private UsuarioRepository repo;
    private UsuariosPruebaInicializador inicializador;

    @BeforeEach
    void preparar() {
        repo = mock(UsuarioRepository.class);
        inicializador = new UsuariosPruebaInicializador();
        ReflectionTestUtils.setField(inicializador, "usuarioRepository", repo);
        ReflectionTestUtils.setField(inicializador, "passwordEncoder", new BCryptPasswordEncoder());
        ReflectionTestUtils.setField(inicializador, "habilitado", true);
    }

    @Test
    void creaVendedorYCompradorDePruebaConContrasenaCifrada() {
        when(repo.findByCorreo(any())).thenReturn(Optional.empty());

        inicializador.run(null);

        ArgumentCaptor<Usuario> creados = ArgumentCaptor.forClass(Usuario.class);
        verify(repo, org.mockito.Mockito.times(2)).save(creados.capture());
        assertEquals("vendedor.prueba@marketroad.local", creados.getAllValues().get(0).getCorreo());
        assertEquals("comprador.prueba@marketroad.local", creados.getAllValues().get(1).getCorreo());
        for (Usuario u : creados.getAllValues()) {
            assertEquals(Rol.USUARIO, u.getRol());
            assertEquals(true, new BCryptPasswordEncoder().matches("Prueba12345", u.getContrasena()));
        }
    }

    @Test
    void noRecreaCuentasExistentesNiCreaNadaSiEstaDeshabilitado() {
        when(repo.findByCorreo(any())).thenReturn(Optional.of(new Usuario()));
        inicializador.run(null);
        verify(repo, never()).save(any());

        ReflectionTestUtils.setField(inicializador, "habilitado", false);
        inicializador.run(null);
        verify(repo, never()).save(any());
    }
}
