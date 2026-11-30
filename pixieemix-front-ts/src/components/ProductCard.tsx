import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import type { Product } from '../types';
import { formatPrice, productImage } from '../utils';
import CategoryChip from './CategoryChip';

export default function ProductCard({ product }: { product: Product }) {
  const { items, addToCart } = useCart();
  const inCart = items.find((i) => i.product.id === product.id)?.quantity ?? 0;
  const available = product.stock - inCart;

  return (
    <article className="card h-100">
      <span className="sku">SKU {product.sku}</span>
      <Link to={`/productos/${product.id}`} className="card-link">
        <img src={productImage(product.imageUrl)} alt={product.name} loading="lazy" />
        <h3>{product.name}</h3>
      </Link>
      <div className="categories">
        {product.categories.map((c) => (
          <CategoryChip key={c.id} category={c} />
        ))}
      </div>
      <p className="price">{formatPrice(product.price)}</p>
      <p className="stock">{product.stock > 0 ? `Stock: ${product.stock}` : 'Agotado'}</p>
      <button className="btn" disabled={available <= 0} onClick={() => addToCart(product)}>
        {available <= 0 ? 'Sin stock' : 'Agregar al carrito'}
      </button>
    </article>
  );
}
