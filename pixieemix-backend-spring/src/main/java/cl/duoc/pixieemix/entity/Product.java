package cl.duoc.pixieemix.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.HashSet;
import java.util.Set;

/** Producto de la tienda PixieeMix (vinilos, CDs, merch y accesorios). */
@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** SKU comercial del producto (entero, único en el catálogo sembrado). */
    @Column(nullable = false)
    private Integer sku;

    @Column(nullable = false, unique = true, length = 50)
    private String name;

    /** Precio en CLP (sin decimales). */
    @Column(nullable = false)
    private Integer price;

    @Column(nullable = false)
    private Integer stock;

    /** Ruta relativa servida por el front: imagenes/vinilo.png, etc. */
    @Column(nullable = false, length = 500)
    private String imageUrl;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
            name = "product_categories",
            joinColumns = @JoinColumn(name = "product_id"),
            inverseJoinColumns = @JoinColumn(name = "category_id"))
    private Set<Category> categories = new HashSet<>();

    /** Imagen genérica cuando el administrador no indica una ruta. */
    public static String defaultImage() {
        return "imagenes/producto.png";
    }
}
