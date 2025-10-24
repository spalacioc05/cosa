import { Controller, Post, Body, Get, HttpException, HttpStatus } from '@nestjs/common';
import { CalcularDto } from './dto/calcular.dto';
import { validateCalcular } from './dto/schemas.js';

@Controller()
export class OperacionesController {
  constructor(operacionesService) {
    this.service = operacionesService;
  }

  @Post('calcular')
  async calcular(@Body() body) {
    try {
      const validation = validateCalcular(body);
      if (!validation.valid) {
        throw new HttpException({ status: 'error', message: validation.message }, HttpStatus.BAD_REQUEST);
      }
      const dto = new CalcularDto(body);
      const res = await this.service.calcular(dto);
      return { status: 'ok', data: res };
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw new HttpException({ status: 'error', message: err.message || 'Error interno' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('historial')
  async historial() {
    try {
      const rows = await this.service.historial();
      return { status: 'ok', data: rows };
    } catch (err) {
      throw new HttpException({ status: 'error', message: err.message || 'Error interno' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
