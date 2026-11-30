import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { errorMessage, productsApi } from '../api';
import CategoryChip from '../components/CategoryChip';
import { useCart } from '../context/CartContext';
import type { Product } from '../types';
import { formatPrice, productImage } from '../utils';

export default function ProductDetail() {
  const { id } = useParams();
  const { items, addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    productsApi
      .get(Number(id))
      .then(setProduct)
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="center">Cargando…</p>;
  if (error || !product) {
    return (
      <section className="center">
        <p className="error">{error || 'Producto no encontrado.'}</p>
        <Link to="/productos">← Volver al catálogo</Link>
      </section>
    );
  }

  const inCart = items.find((i) => i.product.id === product.id)?.quantity ?? 0;
  const available = product.stock - inCart;

  return (
    <section className="product-detail">
      <Link to="/productos">← Volver al catálogo</Link>
      <div className="row g-4 mt-1 align-items-center">
        <div className="col-12 col-md-5 text-center">
          <img src={productImage(product.imageUrl)} alt={product.name} className="img-fluid" />
        </div>
        <div className="col-12 col-md-7">
          <span className="sku-detail">SKU {product.sku}</span>
          <h1>{product.name}</h1>
          <div className="categories mb-3">
            {product.categories.map((c) => (
              <CategoryChip key={c.id} category={c} />
            ))}
          </div>
          <p className="price">{formatPrice(product.price)}</p>
          <p className="stock">{product.stock > 0 ? `Stock: ${product.stock}` : 'Agotado'}</p>
          <button className="btn" disabled={available <= 0} onClick={() => addToCart(product)}>
            {available <= 0 ? 'Sin stock' : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    </section>
  );
}
