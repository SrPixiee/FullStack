package cl.duoc.pixieemix.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/** Se llama PurchaseOrder porque "Order" es palabra reservada en JPQL/SQL. */
@Entity
@Table(name = "orders")
@Getter
@Setter
@NoArgsConstructor
public class PurchaseOrder {

    public static final String ESTADO_CONFIRMADO = "confirmado";
    public static final String PAGO_SIN_PAGO = "sin_pago";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    /** Calculado SIEMPRE en el servidor. */
    @Column(nullable = false)
    private Integer total;

    /** Checkout sin pago: la orden nace confirmada y no se registra ningún medio de pago. */
    @Column(nullable = false, length = 20)
    private String estado = ESTADO_CONFIRMADO;

    @Column(nullable = false, length = 20)
    private String pagoMetodo = PAGO_SIN_PAGO;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    public void addItem(OrderItem item) {
        item.setOrder(this);
        items.add(item);
    }
}
