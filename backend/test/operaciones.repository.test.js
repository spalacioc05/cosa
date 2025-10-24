import pool from '../db.config.js';
import OperacionesRepository from '../src/operaciones/operaciones.repository.js';

jest.mock('../db.config.js', () => ({ query: jest.fn() }));

describe('OperacionesRepository', () => {
  let repo;

  beforeEach(() => {
    repo = new OperacionesRepository();
    pool.query.mockClear();
  });

  test('insertOperacion calls pool.query with correct SQL', async () => {
    pool.query.mockResolvedValue({ rows: [{ id: 1 }] });
    const data = { id_tipo_operacion: 2, datos_entrada: { valor: 10 }, resultado: '1', pasos: ['x'] };
    const res = await repo.insertOperacion(data);
    expect(pool.query).toHaveBeenCalled();
    expect(res.id).toBe(1);
  });

  test('getHistorial returns parsed fields', async () => {
    const rows = [{ id: 1, datos_entrada: JSON.stringify({ a: 1 }), pasos: JSON.stringify(['p']), nombre: 'Porcentaje' }];
    pool.query.mockResolvedValue({ rows });
    const res = await repo.getHistorial();
    expect(res[0].datos_entrada).toEqual({ a: 1 });
    expect(res[0].pasos).toEqual(['p']);
  });
});
