import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { categoriesApi, productsApi } from '../api';
import ProductCard from '../components/ProductCard';
import { useFetch } from '../hooks/useFetch';
import type { Category, Product } from '../types';

export default function Catalog() {
  const [params] = useSearchParams();
  const products = useFetch<Product[]>(productsApi.list, []);
  const categories = useFetch<Category[]>(categoriesApi.list, []);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState(Number(params.get('categoria')) || 0); // viene de la portada (?categoria=ID)

  const filtered = products.data.filter(
    (p) =>
      p.name.toLowerCase().includes(search.trim().toLowerCase()) &&
      (categoryId === 0 || p.categories.some((c) => c.id === categoryId)),
  );

  return (
    <section>
      <div className="hero">
        <h1>Catálogo de productos</h1>
        <p>Vinilos, CDs, accesorios y mucho más. Elige tu próximo producto.</p>
      </div>

      <form className="row g-2 mb-4" role="search" onSubmit={(e) => e.preventDefault()}>
        <div className="col-12 col-md-8">
          <label htmlFor="buscar" className="visually-hidden">Buscar productos</label>
          <input
            id="buscar" className="form-control" type="search" placeholder="Buscar productos…"
            value={search} onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="col-12 col-md-4">
          <label htmlFor="categoria" className="visually-hidden">Filtrar por categoría</label>
          <select id="categoria" className="form-select" value={categoryId} onChange={(e) => setCategoryId(Number(e.target.value))}>
            <option value={0}>Todas las categorías</option>
            {categories.data.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </form>

      {products.loading && <p className="center">Cargando…</p>}
      {products.error && <p className="error center">{products.error}</p>}
      {!products.loading && !products.error && filtered.length === 0 && <p className="center">No hay resultados.</p>}

      {/* Grilla responsiva de Bootstrap: 1 columna en móvil, 2 en tablet, 3-4 en escritorio */}
      <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-3">
        {filtered.map((p) => (
          <div className="col" key={p.id}>
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}
