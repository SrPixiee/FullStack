import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAdmin, signOut } = useAuth();
  const { totalItems, clearCart } = useCart();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false); // menú colapsable en pantallas pequeñas
  const close = () => setOpen(false);

  function handleLogout() {
    close();
    signOut();
    clearCart(); // el carrito no debe quedar para el siguiente usuario del PC
    navigate('/login');
  }

  return (
    <header className="sticky-top">
      <nav className="navbar navbar-expand-md navbar-dark pm-navbar px-3" aria-label="Navegación principal">
        <Link to="/" className="navbar-brand brand" onClick={close}>
          <span className="brand-mark" aria-hidden>PM</span> PixieeMix
        </Link>
        <button
          className="navbar-toggler" type="button" aria-controls="menu-principal"
          aria-expanded={open} aria-label="Mostrar u ocultar el menú" onClick={() => setOpen((o) => !o)}
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse${open ? ' show' : ''}`} id="menu-principal">
          <ul className="navbar-nav ms-auto align-items-md-center gap-md-2">
            <li className="nav-item"><NavLink className="nav-link" to="/" end onClick={close}>Inicio</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/productos" onClick={close}>Productos</NavLink></li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/carrito" onClick={close}>
                Carrito <span className="badge pm-badge">{totalItems}</span>
              </NavLink>
            </li>
            {user && <li className="nav-item"><NavLink className="nav-link" to="/mis-compras" onClick={close}>Mis compras</NavLink></li>}
            {isAdmin && <li className="nav-item"><NavLink className="nav-link" to="/admin" onClick={close}>Admin</NavLink></li>}
            {user ? (
              <>
                <li className="nav-item user text-white">
                  Hola, {user.name.split(' ')[0]} {isAdmin && <span className="role-tag">ADMIN</span>}
                </li>
                <li className="nav-item"><button className="btn btn-ghost" onClick={handleLogout}>Salir</button></li>
              </>
            ) : (
              <li className="nav-item"><NavLink className="nav-link" to="/login" onClick={close}>Iniciar sesión</NavLink></li>
            )}
          </ul>
        </div>
      </nav>
    </header>
  );
}
