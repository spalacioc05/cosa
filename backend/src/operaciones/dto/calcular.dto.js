// DTO simple para la petición /calcular
export class CalcularDto {
  /**
   * id_tipo_operacion: number
   * datos_entrada: object (forma depende del tipo)
   */
  constructor({ id_tipo_operacion, datos_entrada }) {
    this.id_tipo_operacion = Number(id_tipo_operacion);
    this.datos_entrada = datos_entrada;
  }
}
