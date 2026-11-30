import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { errorMessage } from '../api';
import FormField from '../components/FormField';
import { useAuth } from '../context/AuthContext';
import { hasErrors, validateEmail, validateLoginPassword } from '../validators';

export default function Login() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const errors = { email: validateEmail(email), password: validateLoginPassword(password) };
  const show = (f: keyof typeof errors) => (touched[f] ? errors[f] : '');
  const blur = (f: keyof typeof errors) => () => setTouched((t) => ({ ...t, [f]: true }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError('');
    setTouched({ email: true, password: true });
    if (hasErrors(errors)) return; // no se envía nada al backend con datos inválidos
    setLoading(true);
    try {
      await signIn(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="login">
      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <h1 className="h3">Iniciar sesión en PixieeMix</h1>
        <FormField
          id="login-email" label="Email" type="email" value={email} autoComplete="username"
          placeholder="nombre@correo.com" error={show('email')} onChange={setEmail} onBlur={blur('email')}
        />
        <FormField
          id="login-password" label="Contraseña" type="password" value={password} autoComplete="current-password"
          error={show('password')} onChange={setPassword} onBlur={blur('password')}
        />
        {serverError && <div className="alert alert-danger py-2 mb-3" role="alert">{serverError}</div>}
        <button className="btn" disabled={loading}>{loading ? 'Ingresando…' : 'Ingresar'}</button>
        <p className="hint">
          ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
        </p>
      </form>
    </section>
  );
}
