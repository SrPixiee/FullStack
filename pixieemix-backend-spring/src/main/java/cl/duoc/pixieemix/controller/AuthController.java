package cl.duoc.pixieemix.controller;

import cl.duoc.pixieemix.dto.AuthDtos.AuthResponse;
import cl.duoc.pixieemix.dto.AuthDtos.LoginRequest;
import cl.duoc.pixieemix.dto.AuthDtos.RegisterRequest;
import cl.duoc.pixieemix.dto.UserDtos.UserResponse;
import cl.duoc.pixieemix.security.AuthUser;
import cl.duoc.pixieemix.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Auth")
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @Operation(summary = "Iniciar sesión", description = "Devuelve un JWT válido por 120 minutos (configurable).")
    @SecurityRequirements // público
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Login correcto"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "401", description = "Credenciales inválidas")
    })
    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return authService.login(req);
    }

    @Operation(summary = "Registrarse", description = "Crea una cuenta con rol USER y devuelve su JWT.")
    @SecurityRequirements // público
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Cuenta creada"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "409", description = "El email ya está registrado")
    })
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        return authService.register(req);
    }

    @Operation(summary = "Usuario actual", description = "Datos del dueño del token (rol incluido, leído desde la BD).")
    @ApiResponse(responseCode = "200", description = "Usuario autenticado")
    @GetMapping("/me")
    public UserResponse me(@Parameter(hidden = true) @AuthenticationPrincipal AuthUser me) {
        return authService.me(me);
    }

    @Operation(summary = "Renovar token",
            description = "Con un JWT aún vigente entrega uno nuevo (sesión deslizante). Con token vencido responde 401.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Token renovado"),
            @ApiResponse(responseCode = "401", description = "Token inválido o vencido")
    })
    @PostMapping("/refresh")
    public AuthResponse refresh(@Parameter(hidden = true) @AuthenticationPrincipal AuthUser me) {
        return authService.refresh(me);
    }
}
