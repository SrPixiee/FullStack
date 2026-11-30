package cl.duoc.pixieemix.service;

import cl.duoc.pixieemix.dto.AuthDtos.AuthResponse;
import cl.duoc.pixieemix.dto.AuthDtos.LoginRequest;
import cl.duoc.pixieemix.dto.AuthDtos.RegisterRequest;
import cl.duoc.pixieemix.entity.Role;
import cl.duoc.pixieemix.entity.User;
import cl.duoc.pixieemix.exception.ApiException;
import cl.duoc.pixieemix.repository.RoleRepository;
import cl.duoc.pixieemix.repository.UserRepository;
import cl.duoc.pixieemix.security.AuthUser;
import cl.duoc.pixieemix.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class AuthServiceTest {

    @Mock UserRepository userRepository;
    @Mock RoleRepository roleRepository;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(4); // costo bajo: tests rápidos
    private JwtService jwt;
    private AuthService service;
    private User existing;

    @BeforeEach
    void setUp() {
        jwt = new JwtService("una-clave-de-prueba-de-al-menos-32-caracteres!", 60);
        service = new AuthService(userRepository, roleRepository, encoder, jwt);

        existing = new User();
        existing.setId(5L);
        existing.setName("Juan Pérez");
        existing.setEmail("juan@pixieemix.com");
        existing.setPassword(encoder.encode("Clave1234"));
        existing.setRole(new Role(Role.USER));
        when(userRepository.findByEmail("juan@pixieemix.com")).thenReturn(Optional.of(existing));
        when(userRepository.findById(5L)).thenReturn(Optional.of(existing));
    }

    @Test
    void loginCorrectoDevuelveTokenValido() {
        AuthResponse res = service.login(new LoginRequest("  JUAN@pixieemix.com ", "Clave1234"));
        assertThat(jwt.parseUserId(res.token())).contains(5L);
    }

    @Test
    void loginConClaveIncorrectaDa401() {
        assertThatThrownBy(() -> service.login(new LoginRequest("juan@pixieemix.com", "mala")))
                .isInstanceOf(ApiException.class);
    }

    @Test
    void loginConEmailInexistenteDaElMismoError() {
        when(userRepository.findByEmail("nadie@x.com")).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.login(new LoginRequest("nadie@x.com", "Clave1234")))
                .isInstanceOf(ApiException.class)
                .hasMessage("Credenciales inválidas");
    }

    @Test
    void registroCreaUsuarioConRolUserYClaveEncriptada() {
        when(userRepository.existsByEmail("nuevo@x.com")).thenReturn(false);
        when(roleRepository.findByName(Role.USER)).thenReturn(Optional.of(new Role(Role.USER)));

        service.register(new RegisterRequest("Nuevo", "Nuevo@X.com", "Clave1234"));

        org.mockito.ArgumentCaptor<User> captor = org.mockito.ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        User saved = captor.getValue();
        assertThat(saved.getEmail()).isEqualTo("nuevo@x.com");
        assertThat(saved.getRole().getName()).isEqualTo(Role.USER);
        assertThat(saved.getPassword()).isNotEqualTo("Clave1234");
        assertThat(encoder.matches("Clave1234", saved.getPassword())).isTrue();
    }

    @Test
    void registroConEmailRepetidoDa409() {
        when(userRepository.existsByEmail("juan@pixieemix.com")).thenReturn(true);
        assertThatThrownBy(() -> service.register(new RegisterRequest("Otro", "juan@pixieemix.com", "Clave1234")))
                .isInstanceOf(ApiException.class);
        verify(userRepository, never()).save(any());
    }

    @Test
    void refreshEntregaUnTokenNuevoValido() {
        AuthResponse res = service.refresh(new AuthUser(5L, "juan@pixieemix.com", Role.USER));
        assertThat(jwt.parseUserId(res.token())).contains(5L);
    }

    @Test
    void refreshDeUsuarioEliminadoDa401() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.refresh(new AuthUser(99L, "x@x.com", Role.USER)))
                .isInstanceOf(ApiException.class);
    }
}
