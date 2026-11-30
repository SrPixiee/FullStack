import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="pm-footer">
      <div className="container py-4">
        <div className="row g-3">
          <div className="col-12 col-md-5">
            <strong>PixieeMix</strong>
            <p className="mb-0">Tu tienda de música y merch: vinilos, CDs, accesorios y más.</p>
          </div>
          <nav className="col-6 col-md-3" aria-label="Enlaces del pie de página">
            <strong>Enlaces</strong>
            <ul className="list-unstyled mb-0">
              <li><Link to="/">Inicio</Link></li>
              <li><Link to="/productos">Productos</Link></li>
              <li><Link to="/carrito">Carrito</Link></li>
              <li><Link to="/mis-compras">Mis compras</Link></li>
            </ul>
          </nav>
          <address className="col-6 col-md-4 mb-0">
            <strong>Contacto</strong>
            <div>contacto@pixieemix.com</div>
            <div>Santiago, Chile</div>
          </address>
        </div>
        <small className="d-block mt-3">© {new Date().getFullYear()} PixieeMix · Proyecto académico DSY1104</small>
      </div>
    </footer>
  );
}
