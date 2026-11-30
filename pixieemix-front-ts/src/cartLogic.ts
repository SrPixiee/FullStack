import type { CartItem, Product } from './types';

/** Máximo de unidades de un mismo producto por compra. */
export const MAX_PER_ITEM = 99;

/** Agrega 1 unidad respetando el stock. Función pura: no modifica el arreglo original. */
export function addItem(items: CartItem[], product: Product): CartItem[] {
  const existing = items.find((i) => i.product.id === product.id);
  if (!existing) return product.stock > 0 ? [...items, { product, quantity: 1 }] : items;
  if (existing.quantity >= product.stock) return items;
  return items.map((i) => (i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
}

/** Fija la cantidad entre 1 y min(stock, 99). */
export function setItemQuantity(items: CartItem[], productId: number, quantity: number): CartItem[] {
  return items.map((i) => {
    if (i.product.id !== productId) return i;
    const safe = Math.min(Math.max(1, Math.floor(quantity)), i.product.stock, MAX_PER_ITEM);
    return { ...i, quantity: safe };
  });
}

export const removeItem = (items: CartItem[], productId: number): CartItem[] =>
  items.filter((i) => i.product.id !== productId);

export const countItems = (items: CartItem[]): number => items.reduce((acc, i) => acc + i.quantity, 0);

/** Total referencial: el total real lo calcula el backend al comprar. */
export const totalOf = (items: CartItem[]): number =>
  items.reduce((acc, i) => acc + i.quantity * i.product.price, 0);
