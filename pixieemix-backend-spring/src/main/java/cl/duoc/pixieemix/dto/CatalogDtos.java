package cl.duoc.pixieemix.dto;

import cl.duoc.pixieemix.entity.Category;
import cl.duoc.pixieemix.entity.Product;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

import java.util.Comparator;
import java.util.List;

public final class CatalogDtos {

    private CatalogDtos() {
    }

    @Schema(description = "Datos de una categoría de la tienda")
    public record CategoryRequest(
            @Schema(example = "música") @NotBlank @Size(max = 30) String name,
            @Schema(example = "#8b5cf6", pattern = "^#[0-9a-fA-F]{6}$")
            @NotBlank @Pattern(regexp = "^#[0-9a-fA-F]{6}$", message = "debe tener formato #RRGGBB") String color) {
    }

    @Schema(description = "Categoría de la tienda")
    public record CategoryResponse(
            @Schema(example = "1") Long id,
            @Schema(example = "música") String name,
            @Schema(example = "#8b5cf6") String color) {
        public static CategoryResponse from(Category c) {
            return new CategoryResponse(c.getId(), c.getName(), c.getColor());
        }
    }

    @Schema(description = "Datos de un producto de PixieeMix a la venta")
    public record ProductRequest(
            @Schema(description = "SKU del producto", example = "1001")
            @NotNull @Min(1) @Max(999_999) Integer sku,
            @Schema(example = "Vinilo Noches de Jazz") @NotBlank @Size(max = 50) String name,
            @Schema(description = "Precio en CLP", example = "24990") @NotNull @Min(0) @Max(10_000_000) Integer price,
            @Schema(example = "12") @NotNull @Min(0) @Max(100_000) Integer stock,
            // Ruta relativa servida por el front (public/imagenes) o URL https.
            @Schema(description = "Ruta relativa imagenes/archive.png o URL https. Vacío = imagen genérica",
                    example = "imagenes/vinilo.png", nullable = true)
            @Size(max = 500)
            @Pattern(regexp = "^$|^https://\\S+|^imagenes/[A-Za-z0-9._/-]+$",
                    message = "debe ser una URL https o una ruta relativa imagenes/...") String imageUrl,
            @ArraySchema(arraySchema = @Schema(description = "IDs de las categorías (1 a 3)", example = "[1, 4]"),
                    minItems = 1, maxItems = 3)
            @NotEmpty(message = "debe tener al menos una categoría")
            @Size(max = 3, message = "máximo 3 categorías")
            List<@NotNull Long> categoryIds) {
    }

    @Schema(description = "Producto de PixieeMix a la venta")
    public record ProductResponse(
            @Schema(example = "1") Long id,
            @Schema(example = "1001") Integer sku,
            @Schema(example = "Vinilo Noches de Jazz") String name,
            @Schema(example = "24990") Integer price,
            @Schema(example = "12") Integer stock,
            @Schema(example = "imagenes/vinilo.png") String imageUrl,
            List<CategoryResponse> categories) {
        public static ProductResponse from(Product p) {
            return new ProductResponse(
                    p.getId(), p.getSku(), p.getName(), p.getPrice(), p.getStock(), p.getImageUrl(),
                    p.getCategories().stream()
                            .sorted(Comparator.comparing(Category::getName))
                            .map(CategoryResponse::from)
                            .toList());
        }
    }
}
