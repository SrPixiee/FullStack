package cl.duoc.pixieemix.service;

import cl.duoc.pixieemix.dto.OrderDtos.OrderItemRequest;
import cl.duoc.pixieemix.dto.OrderDtos.OrderRequest;
import cl.duoc.pixieemix.dto.OrderDtos.OrderResponse;
import cl.duoc.pixieemix.entity.OrderItem;
import cl.duoc.pixieemix.entity.Product;
import cl.duoc.pixieemix.entity.PurchaseOrder;
import cl.duoc.pixieemix.entity.User;
import cl.duoc.pixieemix.exception.ApiException;
import cl.duoc.pixieemix.repository.OrderRepository;
import cl.duoc.pixieemix.repository.ProductRepository;
import cl.duoc.pixieemix.repository.UserRepository;
import cl.duoc.pixieemix.security.AuthUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.TreeMap;

@Service
@RequiredArgsConstructor
@Transactional
public class OrderService {

    private static final int MAX_PER_PRODUCT = 99;

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    /**
     * Crea la orden en UNA transacción: valida stock, lo descuenta y calcula el total
     * con los precios de la BD. Es un checkout SIN pago: queda confirmada y sin método de pago.
     * Si algo falla, no se guarda nada (rollback).
     */
    public OrderResponse create(AuthUser me, OrderRequest req) {
        User user = userRepository.findById(me.id())
                .orElseThrow(() -> ApiException.unauthorized("Usuario no existe"));

        // Agrupar productos repetidos. TreeMap = orden por id, así los locks se toman siempre
        // en el mismo orden y se evitan deadlocks entre compras simultáneas.
        Map<Long, Integer> quantities = new TreeMap<>();
        for (OrderItemRequest item : req.items()) {
            quantities.merge(item.productId(), item.quantity(), Integer::sum);
        }

        PurchaseOrder order = new PurchaseOrder();
        order.setUser(user);
        order.setEstado(PurchaseOrder.ESTADO_CONFIRMADO);
        order.setPagoMetodo(PurchaseOrder.PAGO_SIN_PAGO);
        int total = 0;

        for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {
            int quantity = entry.getValue();
            if (quantity > MAX_PER_PRODUCT) {
                throw ApiException.badRequest("Máximo " + MAX_PER_PRODUCT + " unidades por producto");
            }
            Product product = productRepository.findByIdForUpdate(entry.getKey())
                    .orElseThrow(() -> ApiException.notFound("El producto " + entry.getKey() + " no existe"));
            if (product.getStock() < quantity) {
                throw ApiException.conflict("Stock insuficiente para " + product.getName()
                        + " (quedan " + product.getStock() + ")");
            }
            product.setStock(product.getStock() - quantity);

            OrderItem item = new OrderItem();
            item.setProduct(product);
            item.setProductName(product.getName());
            item.setUnitPrice(product.getPrice());
            item.setQuantity(quantity);
            order.addItem(item);

            total = Math.addExact(total, Math.multiplyExact(product.getPrice(), quantity));
        }

        order.setTotal(total);
        return OrderResponse.from(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> mine(AuthUser me) {
        return orderRepository.findByUser_IdOrderByCreatedAtDesc(me.id()).stream().map(OrderResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> findAll() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream().map(OrderResponse::from).toList();
    }
}
