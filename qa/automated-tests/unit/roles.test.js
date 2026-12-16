const { requerirRol } = require('../../../src/backend/middlewares/roles');

const ejecutar = (rol, permitidos) => {
  let resultado = 'sin-llamar';
  requerirRol(...permitidos)({ usuario: rol ? { rol } : undefined }, {}, (err) => {
    resultado = err ? err.status : 'ok';
  });
  return resultado;
};

describe('control de acceso por rol', () => {
  test('el administrador accede a rutas de administrador', () => {
    expect(ejecutar('admin', ['admin'])).toBe('ok');
  });

  test('el cajero recibe 403 en rutas de administrador', () => {
    expect(ejecutar('cajero', ['admin'])).toBe(403);
  });

  test('sin usuario recibe 403', () => {
    expect(ejecutar(null, ['admin', 'cajero'])).toBe(403);
  });

  test('permite varios roles', () => {
    expect(ejecutar('cajero', ['admin', 'cajero'])).toBe('ok');
  });
});
