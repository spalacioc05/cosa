const http = require('http');
const OperacionesRepository = require('./src/operaciones/operaciones.repository');
const pool = require('./db.config');

const repo = new OperacionesRepository();
const PORT = process.env.PORT || 3000;

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
  });
  res.end(body);
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => {
      if (!data) return resolve(null);
      try {
        resolve(JSON.parse(data));
      } catch (e) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

async function handleCalcular(body) {
  const { id_tipo_operacion, datos_entrada } = body || {};
  if (!id_tipo_operacion) throw { status: 400, message: 'id_tipo_operacion es requerido' };
  let resultado;
  let pasos = [];
  switch (Number(id_tipo_operacion)) {
    case 1: {
      const { a, b, c } = datos_entrada || {};
      if (a == null || b == null || c == null) throw { status: 400, message: 'a, b y c son requeridos para cuadrática' };
      const disc = b * b - 4 * a * c;
      pasos.push(`Discriminante: b^2 - 4ac = ${disc}`);
      if (disc < 0) {
        resultado = 'No tiene raíces reales';
        pasos.push('Discriminante negativo → raíces complejas');
      } else {
        const sqrt = Math.sqrt(disc);
        const x1 = (-b + sqrt) / (2 * a);
        const x2 = (-b - sqrt) / (2 * a);
        resultado = `x1=${x1}, x2=${x2}`;
        pasos.push(`sqrt(discriminante) = ${sqrt}`);
        pasos.push(`x1 = (-b + sqrt)/2a = ${x1}`);
        pasos.push(`x2 = (-b - sqrt)/2a = ${x2}`);
      }
    }
    break;
    case 2: {
      const { valor, porcentaje } = datos_entrada || {};
      if (valor == null || porcentaje == null) throw { status: 400, message: 'valor y porcentaje son requeridos' };
      const res = (Number(valor) * Number(porcentaje)) / 100;
      resultado = String(res);
      pasos.push(`${valor} * ${porcentaje} / 100 = ${res}`);
    }
    break;
    case 3: {
      const { a, b, c } = datos_entrada || {};
      if (a == null || b == null || c == null) throw { status: 400, message: 'a, b y c son requeridos para regla de tres' };
      if (Number(a) === 0) throw { status: 400, message: 'Division por cero en regla de tres' };
      const res = (Number(b) * Number(c)) / Number(a);
      resultado = String(res);
      pasos.push(`(${b} * ${c}) / ${a} = ${res}`);
    }
    break;
    case 4: {
      const { op, x, y } = datos_entrada || {};
      if (!op || x == null || y == null) throw { status: 400, message: 'op, x y y son requeridos para aritmética' };
      let res;
      switch (op) {
        case '+':
          res = Number(x) + Number(y);
          pasos.push(`${x} + ${y} = ${res}`);
          break;
        case '-':
          res = Number(x) - Number(y);
          pasos.push(`${x} - ${y} = ${res}`);
          break;
        case '*':
        case 'x':
          res = Number(x) * Number(y);
          pasos.push(`${x} * ${y} = ${res}`);
          break;
        case '/':
          if (Number(y) === 0) throw { status: 400, message: 'Division por cero' };
          res = Number(x) / Number(y);
          pasos.push(`${x} / ${y} = ${res}`);
          break;
        default:
          throw { status: 400, message: 'Operación aritmética desconocida' };
      }
      resultado = String(res);
    }
    break;
    default:
      throw { status: 400, message: 'Tipo de operación desconocido' };
  }

  const saved = await repo.insertOperacion({ id_tipo_operacion, datos_entrada, resultado, pasos });
  return { resultado, pasos, saved };
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
      });
      return res.end();
    }
    if (req.method === 'GET' && req.url === '/historial') {
      const rows = await repo.getHistorial();
      return sendJson(res, 200, { status: 'ok', data: rows });
    }

    if (req.method === 'POST' && req.url === '/calcular') {
      const body = await parseBody(req);
      const out = await handleCalcular(body);
      return sendJson(res, 200, { status: 'ok', data: out });
    }

    // Default 404
    sendJson(res, 404, { status: 'error', message: 'Not found' });
  } catch (err) {
    const status = err && err.status ? err.status : 500;
    sendJson(res, status, { status: 'error', message: err.message || err });
  }
});

server.listen(PORT, () => {
  console.log(`💡 Dev expressless server listening on http://localhost:${PORT}`);
});

module.exports = server;
