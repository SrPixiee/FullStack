import { addItem, countItems, MAX_PER_ITEM, removeItem, setItemQuantity, totalOf } from './cartLogic';
import type { CartItem, Product } from './types';

const product = (id: number, stock: number, price = 1000): Product => ({
  id, sku: id, name: `Producto ${id}`, price, stock, imageUrl: '', categories: [],
});

describe('cartLogic', () => {
  describe('addItem', () => {
    it('agrega un producto nuevo con cantidad 1', () => {
      const result = addItem([], product(1, 5));
      expect(result.length).toBe(1);
      expect(result[0].quantity).toBe(1);
    });

    it('suma 1 si el producto ya está en el carrito', () => {
      const first = addItem([], product(1, 5));
      expect(addItem(first, product(1, 5))[0].quantity).toBe(2);
    });

    it('no agrega productos sin stock', () => {
      expect(addItem([], product(1, 0)).length).toBe(0);
    });

    it('no supera el stock disponible', () => {
      const items: CartItem[] = [{ product: product(1, 2), quantity: 2 }];
      expect(addItem(items, product(1, 2))[0].quantity).toBe(2);
    });

    it('no modifica el arreglo original (función pura)', () => {
      const original: CartItem[] = [{ product: product(1, 5), quantity: 1 }];
      addItem(original, product(1, 5));
      expect(original[0].quantity).toBe(1);
    });
  });

  describe('setItemQuantity', () => {
    const items: CartItem[] = [{ product: product(1, 10), quantity: 1 }];

    it('actualiza la cantidad', () => {
      expect(setItemQuantity(items, 1, 4)[0].quantity).toBe(4);
    });
    it('no baja de 1', () => {
      expect(setItemQuantity(items, 1, 0)[0].quantity).toBe(1);
      expect(setItemQuantity(items, 1, -5)[0].quantity).toBe(1);
    });
    it('no supera el stock', () => {
      expect(setItemQuantity(items, 1, 50)[0].quantity).toBe(10);
    });
    it('no supera el máximo por ítem aunque haya más stock', () => {
      const big: CartItem[] = [{ product: product(1, 500), quantity: 1 }];
      expect(setItemQuantity(big, 1, 300)[0].quantity).toBe(MAX_PER_ITEM);
    });
    it('redondea cantidades decimales hacia abajo', () => {
      expect(setItemQuantity(items, 1, 3.9)[0].quantity).toBe(3);
    });
    it('no toca otros productos', () => {
      const two: CartItem[] = [...items, { product: product(2, 10), quantity: 2 }];
      expect(setItemQuantity(two, 1, 5)[1].quantity).toBe(2);
    });
  });

  describe('removeItem, countItems y totalOf', () => {
    const items: CartItem[] = [
      { product: product(1, 10, 1000), quantity: 2 },
      { product: product(2, 10, 500), quantity: 3 },
    ];
    it('elimina un producto', () => expect(removeItem(items, 1).map((i) => i.product.id)).toEqual([2]));
    it('cuenta las unidades', () => expect(countItems(items)).toBe(5));
    it('calcula el total referencial', () => expect(totalOf(items)).toBe(2 * 1000 + 3 * 500));
    it('con carrito vacío todo es 0', () => {
      expect(countItems([])).toBe(0);
      expect(totalOf([])).toBe(0);
    });
  });
});
