jest.setTimeout(30000);

let pool;
let OperacionesRepository;

describe('Operaciones integration tests (Neon)', () => {
  let repo;

  beforeAll(async () => {
    // dynamic import to allow using ES module styled db.config.js
    const dbmod = await import('../db.config.js');
    pool = dbmod.default || dbmod;
  const repoMod = await import('../src/operaciones/operaciones.repository.js');
  OperacionesRepository = repoMod.default || repoMod;

    // Verify DB connection
    await pool.query('SELECT 1');
    repo = new OperacionesRepository();
  });

  afterAll(async () => {
    try {
      await pool.end();
    } catch (e) {
      // ignore
    }
  });

  const insertedIds = [];

  afterEach(async () => {
    // cleanup inserted records
    for (const id of insertedIds.splice(0)) {
      try {
        await pool.query('DELETE FROM tbl_operaciones WHERE id_operacion = $1', [id]);
      } catch (e) {
        // ignore cleanup errors
      }
    }
  });

  test('insertar y verificar - porcentaje (tipo 2)', async () => {
    const data = { id_tipo_operacion: 2, datos_entrada: { valor: 200, porcentaje: 10 } };
    const saved = await repo.insertOperacion({ id_tipo_operacion: data.id_tipo_operacion, datos_entrada: data.datos_entrada, resultado: '20', pasos: ['200 * 10 / 100 = 20'] });
    expect(saved).toHaveProperty('id_operacion');
    insertedIds.push(saved.id_operacion);

    const res = await pool.query('SELECT * FROM tbl_operaciones WHERE id_operacion = $1', [saved.id_operacion]);
    expect(res.rowCount).toBe(1);
    const row = res.rows[0];
    expect(row.id_tipo_operacion).toBe(2);
    const parsed = typeof row.datos_entrada === 'string' ? JSON.parse(row.datos_entrada) : row.datos_entrada;
    expect(parsed).toEqual({ valor: 200, porcentaje: 10 });
  });

  test('insertar y verificar - regla de tres (tipo 3)', async () => {
    const data = { id_tipo_operacion: 3, datos_entrada: { a: 5, b: 10, c: 2 } };
    const resultado = String((data.datos_entrada.b * data.datos_entrada.c) / data.datos_entrada.a);
    const pasos = [`(${data.datos_entrada.b} * ${data.datos_entrada.c}) / ${data.datos_entrada.a} = ${resultado}`];
    const saved = await repo.insertOperacion({ id_tipo_operacion: data.id_tipo_operacion, datos_entrada: data.datos_entrada, resultado, pasos });
    expect(saved).toHaveProperty('id_operacion');
    insertedIds.push(saved.id_operacion);

    const res = await pool.query('SELECT * FROM tbl_operaciones WHERE id_operacion = $1', [saved.id_operacion]);
    expect(res.rowCount).toBe(1);
  });

  test('insertar y verificar - aritmetica (tipo 4)', async () => {
    const data = { id_tipo_operacion: 4, datos_entrada: { op: '+', x: 3, y: 4 } };
    const resultado = String(data.datos_entrada.x + data.datos_entrada.y);
    const pasos = [`${data.datos_entrada.x} + ${data.datos_entrada.y} = ${resultado}`];
    const saved = await repo.insertOperacion({ id_tipo_operacion: data.id_tipo_operacion, datos_entrada: data.datos_entrada, resultado, pasos });
    expect(saved).toHaveProperty('id_operacion');
    insertedIds.push(saved.id_operacion);

    const res = await pool.query('SELECT * FROM tbl_operaciones WHERE id_operacion = $1', [saved.id_operacion]);
    expect(res.rowCount).toBe(1);
  });

  test('insertar y verificar - ecuacion cuadratica (tipo 1)', async () => {
    const data = { id_tipo_operacion: 1, datos_entrada: { a: 1, b: -3, c: 2 } };
    // compute roots
    const disc = data.datos_entrada.b * data.datos_entrada.b - 4 * data.datos_entrada.a * data.datos_entrada.c;
    const sqrt = Math.sqrt(disc);
    const x1 = (-data.datos_entrada.b + sqrt) / (2 * data.datos_entrada.a);
    const x2 = (-data.datos_entrada.b - sqrt) / (2 * data.datos_entrada.a);
    const resultado = `x1=${x1}, x2=${x2}`;
    const pasos = [`Discriminante: ${disc}`, `sqrt=${sqrt}`, `x1=${x1}`, `x2=${x2}`];
    const saved = await repo.insertOperacion({ id_tipo_operacion: data.id_tipo_operacion, datos_entrada: data.datos_entrada, resultado, pasos });
    expect(saved).toHaveProperty('id_operacion');
    insertedIds.push(saved.id_operacion);

    const res = await pool.query('SELECT * FROM tbl_operaciones WHERE id_operacion = $1', [saved.id_operacion]);
    expect(res.rowCount).toBe(1);
  });
});
