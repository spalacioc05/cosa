const request = require('supertest');
const { spawn } = require('child_process');
const http = require('http');

function waitForServer(url, timeout = 10000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    (function ping() {
      const req = http.request(url, { method: 'GET' }, (res) => {
        resolve();
      });
      req.on('error', (err) => {
        if (Date.now() - start > timeout) return reject(new Error('Timeout waiting for server'));
        setTimeout(ping, 200);
      });
      req.end();
    })();
  });
}

describe('Operaciones HTTP integration (spawn server) - Neon', () => {
  let serverProcess;
  const base = 'http://localhost:3000';
  const pool = require('../db.config.js');
  const inserted = [];

  beforeAll(async () => {
    serverProcess = spawn(process.execPath, ['index.js'], { cwd: __dirname + '/../', stdio: ['ignore', 'pipe', 'pipe'] });
    serverProcess.stdout.on('data', (d) => process.stdout.write(`[server] ${d}`));
    serverProcess.stderr.on('data', (d) => process.stderr.write(`[server-err] ${d}`));
    await waitForServer(`${base}/`);
  }, 20000);

  afterAll(async () => {
    try {
      for (const id of inserted.splice(0)) {
        await pool.query('DELETE FROM tbl_operaciones WHERE id_operacion = $1', [id]);
      }
    } catch (e) {
      // ignore
    }
    if (serverProcess && !serverProcess.killed) serverProcess.kill();
    try { await pool.end(); } catch (e) {}
  });

  test('POST /calcular -> porcentaje (tipo 2) inserts into DB', async () => {
    const body = { id_tipo_operacion: 2, datos_entrada: { valor: 250, porcentaje: 20 } };
    const res = await request(base).post('/calcular').send(body).set('Accept', 'application/json');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
    const saved = res.body.data.saved;
    expect(saved).toHaveProperty('id_operacion');
    inserted.push(saved.id_operacion);

    const q = await pool.query('SELECT * FROM tbl_operaciones WHERE id_operacion = $1', [saved.id_operacion]);
    expect(q.rowCount).toBe(1);
  }, 20000);

  test('POST /calcular -> regla de tres (tipo 3) inserts into DB', async () => {
    const body = { id_tipo_operacion: 3, datos_entrada: { a: 4, b: 8, c: 2 } };
    const res = await request(base).post('/calcular').send(body).set('Accept', 'application/json');
    expect(res.status).toBe(200);
    const saved = res.body.data.saved;
    inserted.push(saved.id_operacion);
    const q = await pool.query('SELECT * FROM tbl_operaciones WHERE id_operacion = $1', [saved.id_operacion]);
    expect(q.rowCount).toBe(1);
  }, 20000);

  test('POST /calcular -> aritmetica (tipo 4) inserts into DB', async () => {
    const body = { id_tipo_operacion: 4, datos_entrada: { op: '*', x: 6, y: 7 } };
    const res = await request(base).post('/calcular').send(body).set('Accept', 'application/json');
    expect(res.status).toBe(200);
    const saved = res.body.data.saved;
    inserted.push(saved.id_operacion);
    const q = await pool.query('SELECT * FROM tbl_operaciones WHERE id_operacion = $1', [saved.id_operacion]);
    expect(q.rowCount).toBe(1);
  }, 20000);

  test('POST /calcular -> ecuacion cuadratica (tipo 1) inserts into DB', async () => {
    const body = { id_tipo_operacion: 1, datos_entrada: { a: 1, b: -5, c: 6 } };
    const res = await request(base).post('/calcular').send(body).set('Accept', 'application/json');
    expect(res.status).toBe(200);
    const saved = res.body.data.saved;
    inserted.push(saved.id_operacion);
    const q = await pool.query('SELECT * FROM tbl_operaciones WHERE id_operacion = $1', [saved.id_operacion]);
    expect(q.rowCount).toBe(1);
  }, 20000);
});
