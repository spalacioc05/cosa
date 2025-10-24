import { OperacionesService } from '../src/operaciones/operaciones.service';

describe('OperacionesService', () => {
  let service;
  const mockRepo = {
    insertOperacion: jest.fn().mockResolvedValue({ id: 1 }),
    getHistorial: jest.fn().mockResolvedValue([]),
  };

  beforeEach(() => {
    service = new OperacionesService(mockRepo);
  });

  test('calcular: porcentaje', async () => {
    const dto = { id_tipo_operacion: 2, datos_entrada: { valor: 200, porcentaje: 10 } };
    const res = await service.calcular(dto);
    expect(res.resultado).toBe('20');
    expect(res.pasos.length).toBeGreaterThan(0);
    expect(mockRepo.insertOperacion).toHaveBeenCalled();
  });

  test('calcular: regla de tres con división por cero', async () => {
    const dto = { id_tipo_operacion: 3, datos_entrada: { a: 0, b: 5, c: 10 } };
    await expect(service.calcular(dto)).rejects.toThrow(/Division por cero/);
  });
});
