const {
  redondear, calcularSaldo, calcularEstado, resumirCliente, validarAbono, construirMovimientos,
} = require('../../../src/backend/services/saldos/saldos');

describe('calculo de saldos', () => {
  test('redondea a dos decimales', () => {
    expect(redondear(0.1 + 0.2)).toBe(0.3);
    expect(redondear(10.005)).toBe(10.01);
  });

  test('saldo = deuda - abonos y nunca es negativo', () => {
    expect(calcularSaldo(350, 165)).toBe(185);
    expect(calcularSaldo(100, 100)).toBe(0);
    expect(calcularSaldo(100, 120)).toBe(0);
  });
});

describe('estado de cartera', () => {
  const hoy = '2026-11-06';

  test('sin saldo siempre esta al dia', () => {
    expect(calcularEstado({ saldo: 0, fechaCorte: '2026-10-01' }, hoy)).toBe('al-dia');
  });

  test('corte pasado con saldo es vencido', () => {
    expect(calcularEstado({ saldo: 50, fechaCorte: '2026-11-03' }, hoy)).toBe('vencido');
  });

  test('corte dentro de 7 dias es por vencer (incluye hoy y el dia 7)', () => {
    expect(calcularEstado({ saldo: 50, fechaCorte: '2026-11-06' }, hoy)).toBe('por-vencer');
    expect(calcularEstado({ saldo: 50, fechaCorte: '2026-11-13' }, hoy)).toBe('por-vencer');
  });

  test('corte posterior a 7 dias esta al dia', () => {
    expect(calcularEstado({ saldo: 50, fechaCorte: '2026-11-14' }, hoy)).toBe('al-dia');
  });
});

describe('resumen del cliente', () => {
  test('consolida deuda, abonos, saldo y estado', () => {
    const r = resumirCliente({
      id: 1, cedula: '0923481729', nombre: 'Carlos', telefono: '099', activo: true,
      deuda_inicial: 350, total_abonado: 165, fecha_corte: '2026-11-03', fecha_otorgamiento: '2026-10-03',
    }, '2026-11-06');
    expect(r.saldo).toBe(185);
    expect(r.estado).toBe('vencido');
    expect(r.diasParaCorte).toBe(-3);
  });
});

describe('validacion de abonos', () => {
  test('rechaza monto cero o negativo', () => {
    expect(validarAbono(100, 0)).toBe('El monto debe ser mayor a cero.');
    expect(validarAbono(100, -5)).toBe('El monto debe ser mayor a cero.');
  });

  test('rechaza monto mayor al saldo', () => {
    expect(validarAbono(100, 100.01)).toBe('El monto del abono no puede ser mayor al saldo pendiente.');
  });

  test('acepta abono parcial y total', () => {
    expect(validarAbono(100, 40)).toBeNull();
    expect(validarAbono(100, 100)).toBeNull();
  });
});

describe('linea de tiempo', () => {
  test('calcula saldo corrido con credito, abono y anulacion', () => {
    const creditos = [{ monto: 350, created_at: '2026-10-03T09:00:00Z', usuario: 'Francisco M.', detalle: 'Credito inicial' }];
    const abonos = [
      { numero: 1001, monto: 100, metodo: 'Efectivo (Caja)', nota: 'x', created_at: '2026-10-18T10:00:00Z', usuario: 'Maria', anulado: false },
      { numero: 1002, monto: 65, metodo: 'Efectivo (Caja)', nota: 'y', created_at: '2026-10-28T10:00:00Z', anulado: true, anulado_en: '2026-10-29T08:00:00Z', usuario: 'Maria' },
    ];
    const m = construirMovimientos(creditos, abonos);
    expect(m.map((x) => x.tipo)).toEqual(['credito', 'abono', 'abono', 'anulacion']);
    expect(m.map((x) => x.saldo)).toEqual([350, 250, 185, 250]);
  });
});
