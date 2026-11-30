import { defaultImage, productImage, readStorage } from './utils';

describe('utils', () => {
  describe('productImage', () => {
    it('devuelve la imagen por defecto si no hay URL', () => {
      expect(productImage(undefined)).toBe(defaultImage());
      expect(productImage(null)).toBe(defaultImage());
      expect(productImage('')).toBe(defaultImage());
    });

    it('respeta URLs absolutas, data: y rutas que ya empiezan con /', () => {
      expect(productImage('https://sitio.cl/a.png')).toBe('https://sitio.cl/a.png');
      expect(productImage('data:image/png;base64,AAA')).toBe('data:image/png;base64,AAA');
      expect(productImage('/imagenes/x.png')).toBe('/imagenes/x.png');
    });

    it('convierte rutas relativas del backend en absolutas', () => {
      expect(productImage('imagenes/x.png')).toBe('/imagenes/x.png');
    });
  });

  describe('readStorage', () => {
    const KEY = 'test_utils_key';
    afterEach(() => localStorage.removeItem(KEY));

    it('devuelve el valor por defecto si no existe la clave', () => {
      expect(readStorage(KEY, [1])).toEqual([1]);
    });

    it('lee JSON válido', () => {
      localStorage.setItem(KEY, JSON.stringify({ a: 1 }));
      expect(readStorage(KEY, {})).toEqual({ a: 1 });
    });

    it('no rompe con JSON corrupto', () => {
      localStorage.setItem(KEY, '{no-es-json');
      expect(readStorage(KEY, 'fallback')).toBe('fallback');
    });
  });
});
