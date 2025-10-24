import { Injectable, HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class OperacionesService {
  constructor(operacionesRepository) {
    // Inyección por NestJS: repository será instancia de OperacionesRepository
    this.repos = operacionesRepository;
  }

  async calcular(dto) {
    const { id_tipo_operacion, datos_entrada } = dto;
    if (!id_tipo_operacion) {
      throw new HttpException('id_tipo_operacion es requerido', HttpStatus.BAD_REQUEST);
    }

    let resultado;
    let pasos = [];

    try {
      switch (Number(id_tipo_operacion)) {
        case 1: // Ecuación cuadrática
        {
          const { a, b, c } = datos_entrada || {};
          if (a == null || b == null || c == null) {
            throw new HttpException('a, b y c son requeridos para cuadrática', HttpStatus.BAD_REQUEST);
          }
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
        case 2: // Porcentaje: { valor, porcentaje }
        {
          const { valor, porcentaje } = datos_entrada || {};
          if (valor == null || porcentaje == null) {
            throw new HttpException('valor y porcentaje son requeridos', HttpStatus.BAD_REQUEST);
          }
          const res = (Number(valor) * Number(porcentaje)) / 100;
          resultado = String(res);
          pasos.push(`${valor} * ${porcentaje} / 100 = ${res}`);
        }
        break;
        case 3: // Regla de tres simple: { a, b, c } => (b * c)/a
        {
          const { a, b, c } = datos_entrada || {};
          if (a == null || b == null || c == null) {
            throw new HttpException('a, b y c son requeridos para regla de tres', HttpStatus.BAD_REQUEST);
          }
          if (Number(a) === 0) throw new HttpException('Division por cero en regla de tres', HttpStatus.BAD_REQUEST);
          const res = (Number(b) * Number(c)) / Number(a);
          resultado = String(res);
          pasos.push(`(${b} * ${c}) / ${a} = ${res}`);
        }
        break;
        case 4: // Aritmética básica: { op, x, y }
        {
          const { op, x, y } = datos_entrada || {};
          if (!op || x == null || y == null) {
            throw new HttpException('op, x y y son requeridos para aritmética', HttpStatus.BAD_REQUEST);
          }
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
              if (Number(y) === 0) throw new HttpException('Division por cero', HttpStatus.BAD_REQUEST);
              res = Number(x) / Number(y);
              pasos.push(`${x} / ${y} = ${res}`);
              break;
            default:
              throw new HttpException('Operación aritmética desconocida', HttpStatus.BAD_REQUEST);
          }
          resultado = String(res);
        }
        break;
        default:
          throw new HttpException('Tipo de operación desconocido', HttpStatus.BAD_REQUEST);
      }

      // Persistir operación
      const saved = await this.repos.insertOperacion({ id_tipo_operacion, datos_entrada, resultado, pasos });
      return { resultado, pasos, saved };
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw new HttpException(err.message || 'Error interno', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async historial() {
    return this.repos.getHistorial();
  }
}
