const { diasEntre, sumarDias } = require('../../../src/backend/utils/fechas');

describe('fechas', () => {
  test('diasEntre', () => {
    expect(diasEntre('2026-11-09', '2026-11-06')).toBe(3);
    expect(diasEntre('2026-11-03', '2026-11-06')).toBe(-3);
    expect(diasEntre('2026-11-06', '2026-11-06')).toBe(0);
  });

  test('sumarDias cruza meses y anios', () => {
    expect(sumarDias('2026-10-31', 1)).toBe('2026-11-01');
    expect(sumarDias('2026-12-31', 1)).toBe('2027-01-01');
    expect(sumarDias('2026-11-06', -6)).toBe('2026-10-31');
  });
});
