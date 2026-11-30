import { Link } from 'react-router-dom';
import { categoriesApi, productsApi } from '../api';
import Carousel, { type Slide } from '../components/Carousel';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../hooks/useFetch';
import type { Category, Product } from '../types';

const slides: Slide[] = [
  {
    id: 'vinilos',
    title: 'Vinilos y CDs para tu colección',
    text: 'Ediciones especiales, remixes y sesiones lo-fi. Música para escuchar en grande.',
    image: '/imagenes/vinilo_dorado.jpg',
    alt: 'Vinilo edición dorada de PixieeMix',
    cta: <Link to="/productos" className="btn btn-accent">Ver catálogo</Link>,
  },
  {
    id: 'merch',
    title: 'Merch oficial PixieeMix',
    text: 'Camisetas, gorras y pósters para mostrar tu estilo musical.',
    image: '/imagenes/camiseta.jpg',
    alt: 'Camiseta oficial PixieeMix',
    cta: <Link to="/productos" className="btn btn-accent">Comprar merch</Link>,
  },
  {
    id: 'audio',
    title: 'Audio y accesorios',
    text: 'Audífonos, bocinas portátiles y púas para músicos.',
    image: '/imagenes/audifonos_pixiee.jpg',
    alt: 'Audífonos PixieeMix',
    cta: <Link to="/productos" className="btn btn-accent">Explorar accesorios</Link>,
  },
];

const benefits = [
  { icon: '🎵', title: 'Catálogo variado', text: 'Música, merch y accesorios en un solo lugar.' },
  { icon: '📦', title: 'Stock al día', text: 'Ves la disponibilidad real de cada producto antes de comprar.' },
  { icon: '🔒', title: 'Cuenta segura', text: 'Tus datos y tus compras están protegidos con sesión cifrada.' },
];

export default function Landing() {
  const { user } = useAuth();
  const products = useFetch<Product[]>(productsApi.list, []);
  const categories = useFetch<Category[]>(categoriesApi.list, []);
  const featured = products.data.slice(0, 4);

  return (
    <div className="landing">
      <Carousel slides={slides} />

      <section className="pm-section" aria-labelledby="por-que">
        <h2 id="por-que">¿Por qué PixieeMix?</h2>
        <div className="row row-cols-1 row-cols-md-3 g-3">
          {benefits.map((b) => (
            <div className="col" key={b.title}>
              <article className="pm-feature h-100">
                <span className="pm-feature-icon" aria-hidden>{b.icon}</span>
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </article>
            </div>
          ))}
        </div>
      </section>

      {categories.data.length > 0 && (
        <section className="pm-section" aria-labelledby="categorias">
          <h2 id="categorias">Explora por categoría</h2>
          <div className="pm-cats">
            {categories.data.map((c) => (
              <Link key={c.id} to={`/productos?categoria=${c.id}`} className="pm-cat" style={{ background: c.color }}>
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="pm-section" aria-labelledby="destacados">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <h2 id="destacados" className="mb-0">Productos destacados</h2>
          <Link to="/productos" className="pm-link">Ver todos →</Link>
        </div>
        {products.loading && <p className="center">Cargando…</p>}
        {products.error && <p className="error center">{products.error}</p>}
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3">
          {featured.map((p) => (
            <div className="col" key={p.id}>
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </section>

      {!user && (
        <section className="pm-cta" aria-labelledby="unete">
          <h2 id="unete">Únete a PixieeMix</h2>
          <p>Crea tu cuenta para armar tu carrito y revisar tus compras.</p>
          <Link to="/registro" className="btn btn-accent">Crear cuenta</Link>
        </section>
      )}
    </div>
  );
}
