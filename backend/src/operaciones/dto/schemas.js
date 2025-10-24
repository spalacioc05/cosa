import Joi from 'joi';

export const calcularBaseSchema = Joi.object({
  id_tipo_operacion: Joi.number().integer().required(),
  datos_entrada: Joi.object().required(),
});

export const esquemasPorTipo = {
  1: Joi.object({ // ecuacion cuadratica
    a: Joi.number().required(),
    b: Joi.number().required(),
    c: Joi.number().required(),
  }),
  2: Joi.object({ // porcentaje
    valor: Joi.number().required(),
    porcentaje: Joi.number().required(),
  }),
  3: Joi.object({ // regla de tres
    a: Joi.number().required(),
    b: Joi.number().required(),
    c: Joi.number().required(),
  }),
  4: Joi.object({ // aritmetica
    op: Joi.string().valid('+', '-', '*', 'x', '/').required(),
    x: Joi.number().required(),
    y: Joi.number().required(),
  }),
};

export function validateCalcular(body) {
  const { error: baseErr } = calcularBaseSchema.validate(body);
  if (baseErr) return { valid: false, message: baseErr.message };
  const tipo = Number(body.id_tipo_operacion);
  const esquema = esquemasPorTipo[tipo];
  if (!esquema) return { valid: false, message: 'Tipo de operación no soportado' };
  const { error } = esquema.validate(body.datos_entrada);
  if (error) return { valid: false, message: error.message };
  return { valid: true };
}
