import {
  hasErrors, validateConfirm, validateEmail, validateLoginPassword, validateName, validateNewPassword,
} from './validators';

describe('validators', () => {
  describe('validateEmail', () => {
    it('acepta un email correcto (con espacios alrededor)', () => {
      expect(validateEmail('  juan@correo.cl ')).toBe('');
    });
    it('rechaza vacío, sin arroba y sin dominio', () => {
      expect(validateEmail('')).toContain('obligatorio');
      expect(validateEmail('juancorreo.cl')).toContain('válido');
      expect(validateEmail('juan@correo')).toContain('válido');
    });
    it('rechaza emails de más de 120 caracteres', () => {
      expect(validateEmail('a'.repeat(115) + '@x.cl')).toContain('120');
    });
  });

  describe('validateName', () => {
    it('acepta nombres normales', () => expect(validateName('Ana')).toBe(''));
    it('rechaza vacío, 1 letra y más de 80', () => {
      expect(validateName('   ')).toContain('obligatorio');
      expect(validateName('A')).toContain('al menos 2');
      expect(validateName('A'.repeat(81))).toContain('80');
    });
  });

  describe('validateNewPassword', () => {
    it('acepta una clave con letras y números de 8+ caracteres', () => {
      expect(validateNewPassword('Clave1234')).toBe('');
    });
    it('rechaza clave vacía, corta, sin número, sin letra o demasiado larga', () => {
      expect(validateNewPassword('')).toContain('obligatoria');
      expect(validateNewPassword('abc12')).toContain('8 caracteres');
      expect(validateNewPassword('soloLetras')).toContain('letra y un número');
      expect(validateNewPassword('12345678')).toContain('letra y un número');
      expect(validateNewPassword('a1'.repeat(40))).toContain('72');
    });
  });

  describe('validateLoginPassword', () => {
    it('solo exige que no esté vacía', () => {
      expect(validateLoginPassword('')).toContain('obligatoria');
      expect(validateLoginPassword('x')).toBe('');
    });
  });

  describe('validateConfirm', () => {
    it('detecta coincidencia y diferencias', () => {
      expect(validateConfirm('Clave1234', 'Clave1234')).toBe('');
      expect(validateConfirm('Clave1234', 'otra')).toContain('no coinciden');
      expect(validateConfirm('Clave1234', '')).toContain('Repite');
    });
  });

  describe('hasErrors', () => {
    it('es true si algún campo tiene mensaje', () => {
      expect(hasErrors({ a: '', b: 'mal' })).toBeTrue();
      expect(hasErrors({ a: '', b: '' })).toBeFalse();
    });
  });
});
