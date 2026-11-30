import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { errorMessage } from '../api';
import FormField from '../components/FormField';
import { useAuth } from '../context/AuthContext';
import { hasErrors, validateConfirm, validateEmail, validateName, validateNewPassword } from '../validators';

type Field = 'name' | 'email' | 'password' | 'confirm';

export default function Register() {
  const { user, signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState<Record<Field, string>>({ name: '', email: '', password: '', confirm: '' });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const errors: Record<Field, string> = {
    name: validateName(form.name),
    email: validateEmail(form.email),
    password: validateNewPassword(form.password),
    confirm: validateConfirm(form.password, form.confirm),
  };
  const set = (f: Field) => (value: string) => setForm((prev) => ({ ...prev, [f]: value }));
  const blur = (f: Field) => () => setTouched((t) => ({ ...t, [f]: true }));
  const show = (f: Field) => (touched[f] ? errors[f] : '');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError('');
    setTouched({ name: true, email: true, password: true, confirm: true });
    if (hasErrors(errors)) return;
    setLoading(true);
    try {
      await signUp(form.name.trim(), form.email, form.password);
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="login">
      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <h1 className="h3">Crear cuenta</h1>
        <FormField id="reg-name" label="Nombre" value={form.name} maxLength={80} autoComplete="name"
          error={show('name')} onChange={set('name')} onBlur={blur('name')} />
        <FormField id="reg-email" label="Email" type="email" value={form.email} autoComplete="username"
          placeholder="nombre@correo.com" error={show('email')} onChange={set('email')} onBlur={blur('email')} />
        <FormField id="reg-password" label="Contraseña" type="password" value={form.password} autoComplete="new-password"
          help="Mínimo 8 caracteres, con letras y números." error={show('password')}
          onChange={set('password')} onBlur={blur('password')} />
        <FormField id="reg-confirm" label="Repetir contraseña" type="password" value={form.confirm}
          autoComplete="new-password" error={show('confirm')} onChange={set('confirm')} onBlur={blur('confirm')} />
        {serverError && <div className="alert alert-danger py-2 mb-3" role="alert">{serverError}</div>}
        <button className="btn" disabled={loading}>{loading ? 'Creando…' : 'Registrarme'}</button>
        <p className="hint">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
      </form>
    </section>
  );
}
