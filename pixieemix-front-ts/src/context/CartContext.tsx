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
    // Se filtran entradas con forma inválida (datos viejos o editados a mano)
    readStorage<CartItem[]>(STORAGE_KEY, []).filter((i) => i?.product?.id && i.quantity > 0),
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (product: Product) => setItems((prev) => addItem(prev, product));
  const setQuantity = (productId: number, quantity: number) =>
    setItems((prev) => setItemQuantity(prev, productId, quantity));
  const removeFromCart = (productId: number) => setItems((prev) => removeItem(prev, productId));
  const clearCart = () => setItems([]);

  const totalItems = countItems(items);
  const totalPrice = totalOf(items);

  return (
    <CartContext.Provider value={{ items, addToCart, setQuantity, removeFromCart, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>');
  return ctx;
}
