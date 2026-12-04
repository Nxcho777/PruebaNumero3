
import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '../api/axiosConfig';
import { reservaService } from '../api/entidadService';

vi.mock('../api/axiosConfig', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
}));

describe('CU-04 - Reservas de clases', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('obtiene la lista de reservas', async () => {
    const reservas = [
      { id: 1, estado: 'CONFIRMADA' },
    ];

    apiClient.get.mockResolvedValue({ data: reservas });

    const resultado = await reservaService.listar();

    expect(apiClient.get).toHaveBeenCalledWith('/reservas');
    expect(resultado).toEqual(reservas);
  });

  it('envía una solicitud para crear una reserva', async () => {
    const nuevaReserva = {
      socio: { id: 1 },
      claseGrupal: { id: 1 },
      fechaReserva: '2026-12-04',
    };

    apiClient.post.mockResolvedValue({
      data: {
        id: 2,
        ...nuevaReserva,
        estado: 'CONFIRMADA',
      },
    });

    const resultado = await reservaService.crear(nuevaReserva);

    expect(apiClient.post).toHaveBeenCalledWith(
      '/reservas',
      nuevaReserva
    );

    expect(resultado.estado).toBe('CONFIRMADA');
  });

  it('cancela una reserva mediante PATCH', async () => {
    apiClient.patch.mockResolvedValue({
      data: { id: 1, estado: 'CANCELADA' },
    });

    const resultado = await reservaService.cancelar(1);

    expect(apiClient.patch).toHaveBeenCalledWith(
      '/reservas/1/cancelar'
    );

    expect(resultado.estado).toBe('CANCELADA');
  });

  it('propaga el error 400 cuando no hay cupos', async () => {
    const error = new Error('No hay cupos disponibles');

    error.response = {
      status: 400,
      data: { mensaje: 'No hay cupos disponibles' },
    };

    apiClient.post.mockRejectedValue(error);

    await expect(
      reservaService.crear({
        socio: { id: 1 },
        claseGrupal: { id: 1 },
      })
    ).rejects.toThrow('No hay cupos disponibles');
  });
});
