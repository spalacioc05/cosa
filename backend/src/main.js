import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import pool from '../db.config.js';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  // Verificar conexión a la base de datos antes de iniciar la app
  try {
    await pool.query('SELECT NOW()');
    // El mensaje de conexión ya lo imprime db.config.js, aquí confirmamos.
  } catch (err) {
    console.error('Error al verificar conexión a la BD antes de boot:', err.message || err);
    // Continuamos el arranque para que el servidor pueda responder con errores controlados
  }

  const app = await NestFactory.create(AppModule);
  // Enable CORS so the frontend (vite dev) can call the API
  app.enableCors();
  // Registrar filtro global de excepciones
  app.useGlobalFilters(new HttpExceptionFilter());

  await app.listen(process.env.PORT || 3000);
  console.log(`🚀 Backend escuchando en http://localhost:${process.env.PORT || 3000}`);
}

bootstrap();
