import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { errorMessage, ordersApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice, productImage } from '../utils';

export default function Cart() {
  const { items, setQuantity, removeFromCart, clearCart, totalPrice } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function handleCheckout() {
    // El carrito se puede armar sin cuenta; para confirmar el pedido se pide iniciar sesión.
    // Los productos se conservan (localStorage) y se vuelve al carrito después de ingresar.
    if (!user) {
      navigate('/login', { state: { from: '/carrito' } });
      return;
    }
    setStatus('loading');
    try {
      // Checkout sin pago: solo qué y cuánto. El backend valida stock y calcula el total.
      // No se envían tarjeta, CVV ni método de pago.
      const order = await ordersApi.create(items.map((i) => ({ productId: i.product.id, quantity: i.quantity })));
      clearCart();
      setStatus('done');
      setMessage(`¡Pedido confirmado sin pago! Orden #${order.id} por ${formatPrice(order.total)}`);
    } catch (err) {
      setStatus('error');
      setMessage(errorMessage(err));
    }
  }

  if (status === 'done') {
    return (
      <section className="empty">
        <h1>🎉 {message}</h1>
        <p>El pago se acuerda al momento de la entrega; no se ha cobrado nada.</p>
        <div className="form-row">
          <Link to="/productos" className="btn">Seguir comprando</Link>
          <Link to="/mis-compras" className="btn btn-ghost">Ver mis compras</Link>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="empty">
        <h1>Tu carrito está vacío</h1>
        <Link to="/productos" className="btn">Ver productos</Link>
      </section>
    );
  }

  return (
    <section className="cart">
      <h1>Carrito</h1>
      <ul className="cart-list">
        {items.map(({ product, quantity }) => (
          <li key={product.id} className="cart-item">
            <img src={productImage(product.imageUrl)} alt={product.name} />
            <div className="info">
              <strong>{product.name}</strong>
              <span>SKU {product.sku} · {formatPrice(product.price)} c/u</span>
            </div>
            <div className="qty">
              <button onClick={() => setQuantity(product.id, quantity - 1)} disabled={quantity <= 1}>−</button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity(product.id, quantity + 1)} disabled={quantity >= product.stock}>+</button>
            </div>
            <strong className="subtotal">{formatPrice(product.price * quantity)}</strong>
            <button className="btn btn-ghost danger" onClick={() => removeFromCart(product.id)}>Quitar</button>
          </li>
        ))}
      </ul>

      <div className="cart-footer">
        <button className="btn btn-ghost" onClick={clearCart}>Vaciar carrito</button>
        <div className="total">Total: <strong>{formatPrice(totalPrice)}</strong></div>
        <button className="btn" onClick={handleCheckout} disabled={status === 'loading'}>
          {status === 'loading' ? 'Procesando…' : user ? 'Confirmar pedido' : 'Iniciar sesión para confirmar'}
        </button>
      </div>
      {!user && <p className="hint">Tus productos se guardan. Inicia sesión para confirmar el pedido.</p>}
      <p className="hint">Confirmación sin pago: no se solicitan datos de tarjeta.</p>
      {status === 'error' && <p className="error">{message}</p>}
    </section>
  );
}
