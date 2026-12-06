package api.com.v1.config;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import api.com.v1.model.Rol;
import api.com.v1.model.Usuario;
import api.com.v1.repository.UsuarioRepository;

/**
 * Crea cuentas de prueba conocidas para quien revise el proyecto (docentes): con ellas se hace login en
 * Swagger (POST /api/v1/auth/login) y se prueban las ventas, que necesitan dos personas distintas.
 * Se desactivan con USUARIOS_PRUEBA_HABILITADO=false; no se recrean si el correo ya existe.
 */
@Component
public class UsuariosPruebaInicializador implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(UsuariosPruebaInicializador.class);

    /** nombre, apellido, apodo, correo, contraseña */
    static final List<String[]> CUENTAS = List.of(
            new String[] {"Docente", "Vendedor", "docente.vendedor", "vendedor.prueba@marketroad.local", "Prueba12345"},
            new String[] {"Docente", "Comprador", "docente.comprador", "comprador.prueba@marketroad.local", "Prueba12345"});

    @Autowired
    private UsuarioRepository usuarioRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;

    @Value("${usuarios-prueba.habilitado:true}")
    private boolean habilitado;

    @Override
    public void run(ApplicationArguments args) {
        if (!habilitado) {
            return;
        }
        for (String[] c : CUENTAS) {
            if (usuarioRepository.findByCorreo(c[3]).isPresent()) {
                continue;
            }
            Usuario u = new Usuario();
            u.setNombre(c[0]);
            u.setApellido(c[1]);
            u.setApodo(usuarioRepository.existsByApodo(c[2]) ? null : c[2]);
            u.setCorreo(c[3]);
            u.setContrasena(passwordEncoder.encode(c[4]));
            u.setRol(Rol.USUARIO);
            usuarioRepository.save(u);
            log.info("Usuario de prueba creado: {}", c[3]);
        }
    }
}
