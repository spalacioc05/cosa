const pool = require('../../db.config.js');

class OperacionesRepository {
  async insertOperacion({ id_tipo_operacion, datos_entrada, resultado, pasos }) {
    const q = `INSERT INTO tbl_operaciones (id_tipo_operacion, datos_entrada, resultado, pasos, fecha_creacion)
      VALUES ($1, $2, $3, $4, NOW()) RETURNING *`;
    const values = [
      id_tipo_operacion,
      JSON.stringify(datos_entrada),
      String(resultado),
      JSON.stringify(pasos),
    ];
    const res = await pool.query(q, values);
    return res.rows[0];
  }

  async getHistorial() {
    const q = `SELECT o.*, t.nombre AS tipo_operacion
      FROM tbl_operaciones o
      LEFT JOIN tbl_tipos_operacion t ON o.id_tipo_operacion = t.id_tipo_operacion
      ORDER BY o.fecha_creacion DESC`;
    const res = await pool.query(q);
    return (res.rows || []).map((row) => ({
      ...row,
      datos_entrada: tryParseJson(row.datos_entrada),
      pasos: tryParseJson(row.pasos),
    }));
  }
}

function tryParseJson(v) {
  try {
    return v == null ? null : JSON.parse(v);
  } catch (e) {
    return v;
  }
}

module.exports = OperacionesRepository;
