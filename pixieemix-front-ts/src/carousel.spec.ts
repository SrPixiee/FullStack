import { nextIndex } from './carousel';

describe('nextIndex (carrusel)', () => {
  it('avanza a la siguiente diapositiva', () => expect(nextIndex(0, 3, 1)).toBe(1));
  it('vuelve al inicio después de la última', () => expect(nextIndex(2, 3, 1)).toBe(0));
  it('retrocede a la anterior', () => expect(nextIndex(2, 3, -1)).toBe(1));
  it('desde la primera retrocede a la última', () => expect(nextIndex(0, 3, -1)).toBe(2));
  it('con lista vacía devuelve 0', () => expect(nextIndex(0, 0, 1)).toBe(0));
});
