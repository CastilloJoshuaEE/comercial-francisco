const v = require('../../../src/backend/utils/validators');

describe('validadores', () => {
  test('cedula: 10 digitos numericos', () => {
    expect(v.validarCedula('0912345678')).toBeNull();
    expect(v.validarCedula('091234567')).not.toBeNull();
    expect(v.validarCedula('09123456AB')).not.toBeNull();
    expect(v.validarCedula('')).not.toBeNull();
  });

  test('monto mayor a cero', () => {
    expect(v.validarMonto(10.5)).toBeNull();
    expect(v.validarMonto('25')).toBeNull();
    expect(v.validarMonto(0)).not.toBeNull();
    expect(v.validarMonto(-1)).not.toBeNull();
    expect(v.validarMonto('')).not.toBeNull();
    expect(v.validarMonto('abc')).not.toBeNull();
  });

  test('fecha ISO valida', () => {
    expect(v.validarFecha('2026-11-06')).toBeNull();
    expect(v.validarFecha('2026-02-30')).not.toBeNull();
    expect(v.validarFecha('06/11/2026')).not.toBeNull();
  });

  test('anticipacion: entero mayor a cero', () => {
    expect(v.validarDiasAnticipacion('3')).toBeNull();
    expect(v.validarDiasAnticipacion(10)).toBeNull();
    expect(v.validarDiasAnticipacion('0')).not.toBeNull();
    expect(v.validarDiasAnticipacion('2.5')).not.toBeNull();
    expect(v.validarDiasAnticipacion('-1')).not.toBeNull();
    expect(v.validarDiasAnticipacion('')).not.toBeNull();
  });

  test('telefono, correo, usuario y contrasena', () => {
    expect(v.validarTelefono('0991234567')).toBeNull();
    expect(v.validarTelefono('abc')).not.toBeNull();
    expect(v.validarCorreo('')).toBeNull();
    expect(v.validarCorreo('a@b.com')).toBeNull();
    expect(v.validarCorreo('a@b')).not.toBeNull();
    expect(v.validarUsername('fmoreno')).toBeNull();
    expect(v.validarUsername('a')).not.toBeNull();
    expect(v.validarPassword('Admin2026!')).toBeNull();
    expect(v.validarPassword('corta')).not.toBeNull();
  });

  test('primerError devuelve el primer mensaje no nulo', () => {
    expect(v.primerError(null, 'a', 'b')).toBe('a');
    expect(v.primerError(null, null)).toBeNull();
  });
});
