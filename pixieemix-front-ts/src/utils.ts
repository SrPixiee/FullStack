const clp = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });
const dateFmt = new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium', timeStyle: 'short' });

export const formatPrice = (value: number) => clp.format(value);
export const formatDate = (iso: string) => dateFmt.format(new Date(iso));

/** Imagen local de PixieeMix cuando el producto no trae una URL propia. */
export const defaultImage = () => '/imagenes/vinilo.jpg';

/** Normaliza las rutas relativas del backend (`imagenes/x.png`) a rutas absolutas del sitio. */
export const productImage = (url?: string | null) => {
  if (!url) return defaultImage();
  if (/^(https?:\/\/|data:|\/)/i.test(url)) return url;
  return `/${url.replace(/^\/+/, '')}`;
};

/** Lee JSON de localStorage sin romper la app si el dato está corrupto. */
export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
