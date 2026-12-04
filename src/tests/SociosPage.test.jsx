import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SociosPage from '../pages/SociosPage';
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


describe('CU-03 - Interfaz de socios', () => {
  const plan = {
    id: 1,
    nombre: 'Plan Premium',
    precioMensual: 39990,
    clasesSemanalesMax: 5,
  };

  const socio = {
    id: 1,
    nombreCompleto: 'Socio de prueba',
    rut: '12.345.678-5',
    email: 'socio@example.com',
    estadoMembresia: 'ACTIVO',
    plan,
  };

  let registros;

  beforeEach(() => {
    vi.resetAllMocks();
    registros = [{ ...socio }];

    apiClient.get.mockImplementation(async (ruta) => {
      if (ruta === '/socios') return { data: registros };
      if (ruta === '/planes') return { data: [plan] };
      throw new Error('Ruta inesperada');
    });
  });

  it('muestra los socios registrados en la interfaz', async () => {
    render(<SociosPage />);

    expect(
      await screen.findByText('Socio de prueba')
    ).toBeInTheDocument();

    expect(
      screen.getByText('ACTIVO')
    ).toBeInTheDocument();
  });

  it('registra un socio desde el formulario', async () => {
    const user = userEvent.setup();

    registros = [];

    const payload = {
      nombreCompleto: 'Nuevo Socio',
      rut: '12.345.678-5',
      email: 'nuevo@example.com',
      estadoMembresia: 'ACTIVO',
      plan: { id: 1 },
    };

    apiClient.post.mockImplementation(async () => {
      registros = [{ id: 2, ...payload, plan }];
      return { data: registros[0] };
    });

    render(<SociosPage />);

    await screen.findByRole('option', {
      name: 'Plan Premium',
    });

    await user.type(
      screen.getByLabelText('Nombre completo'),
      payload.nombreCompleto
    );

    await user.click(screen.getByLabelText('RUT'));
    await user.paste('123456785');

    await user.type(
      screen.getByLabelText('Correo electrónico'),
      payload.email
    );

    await user.selectOptions(
      screen.getByLabelText('Plan de membresía'),
      '1'
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Registrar Socio',
      })
    );

    expect(
      await screen.findByText('Socio registrado correctamente.')
    ).toBeInTheDocument();

    expect(apiClient.post).toHaveBeenCalledWith(
      '/socios',
      payload
    );

    expect(
      await screen.findByRole('cell', {
      name: 'Nuevo Socio',
      exact: true,
    })
  ).toBeInTheDocument();
});
  it.each([
    ['ACTIVO', 'Suspender', 'SUSPENDIDO'],
    ['SUSPENDIDO', 'Activar', 'ACTIVO'],
  ])(
    'cambia la membresía de %s mediante %s',
    async (estadoInicial, boton, estadoFinal) => {
      const user = userEvent.setup();

      registros = [
        { ...socio, estadoMembresia: estadoInicial },
      ];

      apiClient.patch.mockImplementation(async () => {
        registros = [
          { ...socio, estadoMembresia: estadoFinal },
        ];
        return { data: registros[0] };
      });

      render(<SociosPage />);

      await user.click(
        await screen.findByRole('button', { name: boton })
      );

      expect(
        await screen.findByText(estadoFinal)
      ).toBeInTheDocument();

      expect(apiClient.patch).toHaveBeenCalledWith(
        '/socios/1/estado',
        null,
        { params: { valor: estadoFinal } }
      );
    }
  );

  it('rechaza el registro de un socio con RUT inválido', async () => {
    const user = userEvent.setup();

    render(<SociosPage />);

    await screen.findByRole('option', {
      name: 'Plan Premium',
    });

    await user.type(
      screen.getByLabelText('Nombre completo'),
      'Nuevo Socio'
    );

    await user.click(screen.getByLabelText('RUT'));
    await user.paste('123456780');

    await user.type(
      screen.getByLabelText('Correo electrónico'),
      'nuevo@example.com'
    );

    await user.selectOptions(
      screen.getByLabelText('Plan de membresía'),
      '1'
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Registrar Socio',
      })
    );

    expect(
      await screen.findByText('Debe ingresar un RUT válido.')
    ).toBeInTheDocument();

    expect(apiClient.post).not.toHaveBeenCalled();
  });
});
