package cl.duoc.pixieemix.service;

import cl.duoc.pixieemix.dto.CatalogDtos.ProductRequest;
import cl.duoc.pixieemix.dto.CatalogDtos.ProductResponse;
import cl.duoc.pixieemix.entity.Category;
import cl.duoc.pixieemix.entity.Product;
import cl.duoc.pixieemix.exception.ApiException;
import cl.duoc.pixieemix.repository.CategoryRepository;
import cl.duoc.pixieemix.repository.OrderItemRepository;
import cl.duoc.pixieemix.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final OrderItemRepository orderItemRepository;

    @Transactional(readOnly = true)
    public List<ProductResponse> findAll() {
        return productRepository.findAllByOrderBySkuAsc().stream().map(ProductResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse findById(Long id) {
        return ProductResponse.from(get(id));
    }

    public ProductResponse create(ProductRequest req) {
        if (productRepository.existsByNameIgnoreCase(req.name().trim())) {
            throw ApiException.conflict("Ya existe un producto llamado " + req.name().trim());
        }
        Product product = new Product();
        apply(product, req);
        return ProductResponse.from(productRepository.save(product));
    }

    public ProductResponse update(Long id, ProductRequest req) {
        Product product = get(id);
        if (productRepository.existsByNameIgnoreCaseAndIdNot(req.name().trim(), id)) {
            throw ApiException.conflict("Ya existe un producto llamado " + req.name().trim());
        }
        apply(product, req);
        return ProductResponse.from(product);
    }

    public void delete(Long id) {
        Product product = get(id);
        if (orderItemRepository.existsByProduct_Id(id)) {
            throw ApiException.conflict("Este producto tiene ventas registradas; deja su stock en 0 en vez de eliminarlo");
        }
        productRepository.delete(product);
    }

    private void apply(Product p, ProductRequest req) {
        Set<Long> ids = new HashSet<>(req.categoryIds());
        List<Category> categories = categoryRepository.findAllById(ids);
        if (categories.size() != ids.size()) {
            throw ApiException.badRequest("Alguna categoría seleccionada no existe");
        }
        p.setSku(req.sku());
        p.setName(req.name().trim());
        p.setPrice(req.price());
        p.setStock(req.stock());
        p.setImageUrl(req.imageUrl() == null || req.imageUrl().isBlank()
                ? Product.defaultImage()
                : req.imageUrl().trim());
        p.setCategories(new HashSet<>(categories));
    }

    private Product get(Long id) {
        return productRepository.findById(id).orElseThrow(() -> ApiException.notFound("Producto no encontrado"));
    }
}
