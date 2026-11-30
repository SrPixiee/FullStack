/** Validaciones de formularios. Devuelven el mensaje de error, o '' si el valor es válido. */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email: string): string {
  const v = email.trim();
  if (!v) return 'El email es obligatorio';
  if (v.length > 120) return 'El email no puede superar los 120 caracteres';
  if (!EMAIL_RE.test(v)) return 'Ingresa un email válido, por ejemplo nombre@correo.com';
  return '';
}

export function validateName(name: string): string {
  const v = name.trim();
  if (!v) return 'El nombre es obligatorio';
  if (v.length < 2) return 'El nombre debe tener al menos 2 caracteres';
  if (v.length > 80) return 'El nombre no puede superar los 80 caracteres';
  return '';
}

/** Para registro: mínimo 8, máximo 72 (límite de BCrypt), con letra y número. */
export function validateNewPassword(password: string): string {
  if (!password) return 'La contraseña es obligatoria';
  if (password.length < 8) return 'La contraseña debe tener al menos 8 caracteres';
  if (password.length > 72) return 'La contraseña no puede superar los 72 caracteres';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Incluye al menos una letra y un número';
  return '';
}

/** Para login solo se exige que no esté vacía (no se revela la política de claves). */
export function validateLoginPassword(password: string): string {
  return password ? '' : 'La contraseña es obligatoria';
}

export function validateConfirm(password: string, confirm: string): string {
  if (!confirm) return 'Repite la contraseña';
  return password === confirm ? '' : 'Las contraseñas no coinciden';
}

export const hasErrors = (errors: Record<string, string>): boolean => Object.values(errors).some(Boolean);
