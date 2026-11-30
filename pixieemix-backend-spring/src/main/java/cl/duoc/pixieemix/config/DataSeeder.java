package cl.duoc.pixieemix.config;

import cl.duoc.pixieemix.entity.Category;
import cl.duoc.pixieemix.entity.Product;
import cl.duoc.pixieemix.entity.Role;
import cl.duoc.pixieemix.entity.User;
import cl.duoc.pixieemix.repository.CategoryRepository;
import cl.duoc.pixieemix.repository.ProductRepository;
import cl.duoc.pixieemix.repository.RoleRepository;
import cl.duoc.pixieemix.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;

/** Carga datos iniciales SOLO si las tablas están vacías. */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.admin-email}")
    private String adminEmail;
    @Value("${app.seed.admin-password}")
    private String adminPassword;
    @Value("${app.seed.user-email}")
    private String userEmail;
    @Value("${app.seed.user-password}")
    private String userPassword;
    @Value("${app.seed.user2-email}")
    private String user2Email;
    @Value("${app.seed.user2-password}")
    private String user2Password;
    @Value("${app.seed.user3-email}")
    private String user3Email;
    @Value("${app.seed.user3-password}")
    private String user3Password;

    @Override
    @Transactional
    public void run(String... args) {
        Role admin = roleRepository.findByName(Role.ADMIN).orElseGet(() -> roleRepository.save(new Role(Role.ADMIN)));
        Role user = roleRepository.findByName(Role.USER).orElseGet(() -> roleRepository.save(new Role(Role.USER)));

        if (userRepository.count() == 0) {
            // Todas las contraseñas se guardan como hash BCrypt (nunca texto plano).
            createUser("Admin PixieeMix", adminEmail, adminPassword, admin);
            createUser("Juan Pérez", userEmail, userPassword, user);
            createUser("María Rojas", user2Email, user2Password, user);
            createUser("Carlos Bravo", user3Email, user3Password, user);
            log.warn("Usuarios de prueba creados ({} / {} / {} / {}). Cambia sus contraseñas fuera de desarrollo.",
                    adminEmail, userEmail, user2Email, user3Email);
        }

        if (categoryRepository.count() == 0) {
            Map<String, String> categories = new LinkedHashMap<>();
            categories.put("música", "#8b5cf6");
            categories.put("merch", "#ec4899");
            categories.put("accesorios", "#f59e0b");
            categories.put("vinilos", "#3b82f6");
            categories.put("cds", "#10b981");
            categories.put("edición especial", "#ef4444");
            categories.forEach((name, color) -> categoryRepository.save(new Category(name, color)));
        }

        if (productRepository.count() == 0) {
            Map<String, Category> cats = categoryRepository.findAll().stream()
                    .collect(Collectors.toMap(Category::getName, c -> c));
            createProduct(cats, 1001, "Vinilo Noches de Jazz", 24990, 12, "imagenes/vinilo.jpg", "música", "vinilos");
            createProduct(cats, 1002, "CD Remixes Vol. 2", 8990, 20, "imagenes/cd_remixes.jpg", "música", "cds");
            createProduct(cats, 1003, "Camiseta oficial PixieeMix", 15990, 15, "imagenes/camiseta.jpg", "merch");
            createProduct(cats, 1004, "Púa Gold", 2990, 40, "imagenes/puas_gold.jpg", "accesorios");
            createProduct(cats, 1005, "Póster Aurora Pop", 21990, 8, "imagenes/aurora_pop.jpg", "merch");
            createProduct(cats, 1006, "Audífonos PixieeMix", 11990, 25, "imagenes/audifonos_pixiee.jpg", "accesorios");
            createProduct(cats, 1007, "CD Lo-Fi Sessions", 9990, 30, "imagenes/cd_lo_fi.jpg", "música", "cds");
            createProduct(cats, 1008, "Gorra bordada PixieeMix", 18990, 10, "imagenes/gorra.jpg", "accesorios");
            createProduct(cats, 1009, "Vinilo Edición Dorada", 32990, 5, "imagenes/vinilo_dorado.jpg",
                    "música", "vinilos", "edición especial");
            createProduct(cats, 1010, "Bocina portátil PixieeMix", 4990, 50, "imagenes/bocina.jpg", "accesorios");
        }
    }

    private void createUser(String name, String email, String password, Role role) {
        User u = new User();
        u.setName(name);
        u.setEmail(User.normalizeEmail(email));
        u.setPassword(passwordEncoder.encode(password));
        u.setRole(role);
        userRepository.save(u);
    }

    private void createProduct(Map<String, Category> cats, int sku, String name, int price, int stock,
                               String imageUrl, String... categories) {
        Product p = new Product();
        p.setSku(sku);
        p.setName(name);
        p.setPrice(price);
        p.setStock(stock);
        p.setImageUrl(imageUrl);
        p.setCategories(Arrays.stream(categories).map(cats::get).collect(Collectors.toCollection(HashSet::new)));
        productRepository.save(p);
    }
}
