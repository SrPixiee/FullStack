import { NavLink, Outlet } from 'react-router-dom';

export default function AdminLayout() {
  return (
    <section>
      <h1>Panel de administración de PixieeMix</h1>
      <nav className="tabs">
        <NavLink to="/admin/productos">Productos</NavLink>
        <NavLink to="/admin/categorias">Categorías</NavLink>
        <NavLink to="/admin/usuarios">Usuarios</NavLink>
        <NavLink to="/admin/ordenes">Órdenes</NavLink>
      </nav>
      <Outlet />
    </section>
  );
}
