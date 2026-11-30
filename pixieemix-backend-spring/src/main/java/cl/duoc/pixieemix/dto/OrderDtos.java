package cl.duoc.pixieemix.dto;

import cl.duoc.pixieemix.entity.OrderItem;
import cl.duoc.pixieemix.entity.PurchaseOrder;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.time.Instant;
import java.util.List;

public final class OrderDtos {

    private OrderDtos() {
    }

    /** El cliente solo envía QUÉ compra y CUÁNTO. El precio y el total los pone el servidor. Sin pago. */
    @Schema(description = "Compra sin pago: solo productos y cantidades. Precio y total los calcula el servidor")
    public record OrderRequest(@NotEmpty @Size(max = 50) List<@Valid OrderItemRequest> items) {
    }

    @Schema(description = "Línea de compra")
    public record OrderItemRequest(
            @Schema(example = "1") @NotNull Long productId,
            @Schema(example = "2", minimum = "1", maximum = "99") @NotNull @Min(1) @Max(99) Integer quantity) {
    }

    @Schema(description = "Línea de una orden (precio congelado al momento de comprar)")
    public record OrderItemResponse(
            @Schema(example = "1") Long productId,
            @Schema(example = "Vinilo Noches de Jazz") String productName,
            @Schema(example = "24990") Integer unitPrice,
            @Schema(example = "2") Integer quantity,
            @Schema(example = "49980") Integer subtotal) {
        public static OrderItemResponse from(OrderItem i) {
            return new OrderItemResponse(i.getProduct().getId(), i.getProductName(), i.getUnitPrice(),
                    i.getQuantity(), i.getUnitPrice() * i.getQuantity());
        }
    }

    @Schema(description = "Orden de compra confirmada, sin pago")
    public record OrderResponse(
            @Schema(example = "1") Long id,
            @Schema(example = "Juan Pérez") String userName,
            @Schema(example = "jperez@pixieemix.com") String userEmail,
            @Schema(description = "Total en CLP calculado por el servidor", example = "49980") Integer total,
            @Schema(description = "Estado de la orden", example = "confirmado") String estado,
            @Schema(description = "Método de pago: siempre sin_pago", example = "sin_pago") String pagoMetodo,
            @Schema(example = "2026-11-12T04:20:00Z") Instant createdAt,
            List<OrderItemResponse> items) {
        public static OrderResponse from(PurchaseOrder o) {
            return new OrderResponse(o.getId(), o.getUser().getName(), o.getUser().getEmail(), o.getTotal(),
                    o.getEstado(), o.getPagoMetodo(), o.getCreatedAt(),
                    o.getItems().stream().map(OrderItemResponse::from).toList());
        }
    }
}
