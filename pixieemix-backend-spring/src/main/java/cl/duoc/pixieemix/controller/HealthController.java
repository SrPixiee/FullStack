package cl.duoc.pixieemix.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/** Endpoint público para verificar que la API está viva (útil en AWS). */
@Tag(name = "Health")
@RestController
public class HealthController {

    @Operation(summary = "Estado del servicio PixieeMix")
    @GetMapping("/api/health")
    public Map<String, String> health() {
        return Map.of("status", "UP", "app", "PixieeMix");
    }
}
