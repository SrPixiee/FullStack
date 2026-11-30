import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { CartProvider } from '../context/CartContext';
import type { Product } from '../types';
import ProductCard from './ProductCard';

// Habilita act() de React en el entorno de pruebas
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const product = (stock: number): Product => ({
  id: 1, sku: 1001, name: 'Vinilo Pixie', price: 15990, stock, imageUrl: 'imagenes/vinilo.png',
  categories: [{ id: 1, name: 'Música', color: '#7b2ff7' }],
});

describe('ProductCard (DOM)', () => {
  let container: HTMLDivElement;
  let root: Root;

  const render = (p: Product) =>
    act(() => {
      root.render(<MemoryRouter><CartProvider><ProductCard product={p} /></CartProvider></MemoryRouter>);
    });

  beforeEach(() => {
    localStorage.clear();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    localStorage.clear();
  });

  it('muestra nombre, SKU, categoría, stock y la imagen con ruta absoluta', () => {
    render(product(3));
    expect(container.querySelector('h3')?.textContent).toBe('Vinilo Pixie');
    expect(container.querySelector('.sku')?.textContent).toContain('1001');
    expect(container.querySelector('.category')?.textContent).toBe('Música');
    expect(container.querySelector('.stock')?.textContent).toBe('Stock: 3');
    expect(container.querySelector('img')?.getAttribute('src')).toBe('/imagenes/vinilo.png');
  });

  it('con stock 0 muestra "Agotado" y el botón queda deshabilitado', () => {
    render(product(0));
    const button = container.querySelector('button') as HTMLButtonElement;
    expect(container.querySelector('.stock')?.textContent).toBe('Agotado');
    expect(button.disabled).toBeTrue();
  });

  it('al hacer clic agrega al carrito y al llegar al stock se deshabilita', () => {
    render(product(1));
    const button = container.querySelector('button') as HTMLButtonElement;
    expect(button.textContent).toBe('Agregar al carrito');
    act(() => button.click());
    expect(button.disabled).toBeTrue();
    expect(button.textContent).toBe('Sin stock');
    expect(JSON.parse(localStorage.getItem('pixieemix_cart_v2') ?? '[]').length).toBe(1);
  });
});
