
import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '../api/axiosConfig';
import { socioService } from '../api/entidadService';

vi.mock('../api/axiosConfig', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
}));

describe('CU-03 - Gestión de socios', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('obtiene la lista de socios', async () => {
    const socios = [
      { id: 1, nombreCompleto: 'Socio de prueba' },
    ];

    apiClient.get.mockResolvedValue({ data: socios });

    const resultado = await socioService.listar();

    expect(apiClient.get).toHaveBeenCalledWith('/socios');
    expect(resultado).toEqual(socios);
  });

  it('registra un socio con un plan de membresía', async () => {
    const nuevoSocio = {
      nombreCompleto: 'Socio de prueba',
      rut: '11.111.111-1',
      email: 'socio@example.com',
      plan: { id: 1 },
    };

    apiClient.post.mockResolvedValue({
      data: { id: 2, ...nuevoSocio },
    });

    const resultado = await socioService.crear(nuevoSocio);

    expect(apiClient.post).toHaveBeenCalledWith(
      '/socios',
      nuevoSocio
    );

    expect(resultado.id).toBe(2);
  });

  it('cambia el estado de membresía a SUSPENDIDO', async () => {
    apiClient.patch.mockResolvedValue({
      data: { id: 1, estadoMembresia: 'SUSPENDIDO' },
    });

    const resultado = await socioService.cambiarEstado(
      1,
      'SUSPENDIDO'
    );

    expect(apiClient.patch).toHaveBeenCalledWith(
      '/socios/1/estado',
      null,
      { params: { valor: 'SUSPENDIDO' } }
    );

    expect(resultado.estadoMembresia).toBe('SUSPENDIDO');
  });
});
