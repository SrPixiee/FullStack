package cl.duoc.pixieemix.security;

import cl.duoc.pixieemix.entity.Role;
import cl.duoc.pixieemix.entity.User;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private static final String SECRET = "una-clave-de-prueba-de-al-menos-32-caracteres!";

    private static User user(long id, String role) {
        User u = new User();
        u.setId(id);
        u.setRole(new Role(role));
        return u;
    }

    @Test
    void tokenGeneradoSeVerificaYDevuelveElIdDelUsuario() {
        JwtService jwt = new JwtService(SECRET, 60);
        String token = jwt.generate(user(7L, Role.USER));
        assertThat(jwt.parseUserId(token)).contains(7L);
    }

    @Test
    void tokenAdulteradoEsRechazado() {
        JwtService jwt = new JwtService(SECRET, 60);
        String token = jwt.generate(user(1L, Role.ADMIN));
        assertThat(jwt.parseUserId(token + "x")).isEmpty();
    }

    @Test
    void tokenFirmadoConOtraClaveEsRechazado() {
        JwtService a = new JwtService(SECRET, 60);
        JwtService b = new JwtService("otra-clave-distinta-de-al-menos-32-caracteres", 60);
        assertThat(b.parseUserId(a.generate(user(1L, Role.USER)))).isEmpty();
    }

    @Test
    void tokenVencidoEsRechazado() {
        JwtService jwt = new JwtService(SECRET, -1); // expira antes de emitirse
        assertThat(jwt.parseUserId(jwt.generate(user(1L, Role.USER)))).isEmpty();
    }

    @Test
    void textoQueNoEsJwtEsRechazado() {
        assertThat(new JwtService(SECRET, 60).parseUserId("basura")).isEmpty();
    }

    @Test
    void secretoCortoEsRechazadoAlIniciar() {
        assertThatThrownBy(() -> new JwtService("corto", 60))
                .isInstanceOf(IllegalStateException.class);
    }
}
