import { Module } from '@nestjs/common';
import { OperacionesController } from './operaciones.controller';
import { OperacionesService } from './operaciones.service';
import OperacionesRepository from './operaciones.repository.js';

@Module({
  controllers: [OperacionesController],
  providers: [OperacionesService, OperacionesRepository],
})
export class OperacionesModule {}
