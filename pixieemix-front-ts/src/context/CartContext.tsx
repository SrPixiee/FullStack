import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { CartItem, Product } from '../types';
import { addItem, countItems, removeItem, setItemQuantity, totalOf } from '../cartLogic';
import { readStorage } from '../utils';

const STORAGE_KEY = 'pixieemix_cart_v2';

interface CartValue {
  items: CartItem[];
  addToCart: (product: Product) => void;
  setQuantity: (productId: number, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEY, []).filter((i) => i?.product?.id && i.quantity > 0),
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const addToCart = (product: Product) => {
  setItems((prev) => addItem(prev, product));
  setToastMessage(`"${product.name}" se agregó al carrito`);
};
  const setQuantity = (productId: number, quantity: number) =>
    setItems((prev) => setItemQuantity(prev, productId, quantity));
  const removeFromCart = (productId: number) => setItems((prev) => removeItem(prev, productId));
  const clearCart = () => setItems([]);

  const totalItems = countItems(items);
  const totalPrice = totalOf(items);

  return (
    <CartContext.Provider value={{ items, addToCart, setQuantity, removeFromCart, clearCart, totalItems, totalPrice }}>
      {children}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: '80px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: '#6ce4da',
            color: '#000000',
            padding: '12px 18px',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
            zIndex: 9999,
            fontWeight: 500,
          }}
        >
          ✓ {toastMessage}
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>');
  return ctx;
}
