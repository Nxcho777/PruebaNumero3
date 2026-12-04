import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ReservasPage from '../pages/ReservasPage';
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

describe('CU-04 - Interfaz de reservas', () => {
  const socio = {
    id: 1,
    nombreCompleto: 'Socio de prueba',
    estadoMembresia: 'ACTIVO',
    plan: {
      id: 1,
      nombre: 'Plan Premium',
    },
  };

  const clase = {
    id: 10,
    disciplina: 'Spinning',
    instructor: 'Instructor de prueba',
    horario: 'Lunes 19:00',
    cuposDisponibles: 5,
    sucursal: {
      id: 1,
      nombre: 'Sede Central',
    },
  };

  let socios;
  let clases;
  let reservas;

  beforeEach(() => {
    vi.resetAllMocks();

    socios = [{ ...socio }];
    clases = [{ ...clase }];

    reservas = [
      {
        id: 20,
        socio,
        claseGrupal: clase,
        fechaReserva: '2026-12-04',
        estado: 'CONFIRMADA',
      },
    ];

    apiClient.get.mockImplementation(async (ruta) => {
      if (ruta === '/socios') {
        return { data: socios };
      }

      if (ruta === '/clases') {
        return { data: clases };
      }

      if (ruta === '/reservas') {
        return { data: reservas };
      }

      throw new Error('Ruta inesperada');
    });
  });

  const seleccionarDatos = async (user) => {
    await screen.findByRole('option', {
      name: /Socio de prueba/,
    });

    await user.selectOptions(
      screen.getByLabelText('Socio'),
      '1'
    );

    await user.selectOptions(
      screen.getByLabelText('Clase grupal'),
      '10'
    );
  };

  it('muestra las reservas registradas', async () => {
    render(<ReservasPage />);

    expect(
      await screen.findByRole('cell', {
        name: 'Socio de prueba',
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText('CONFIRMADA')
    ).toBeInTheDocument();
  });

  it('crea una reserva y actualiza los cupos', async () => {
    const user = userEvent.setup();

    reservas = [];

    apiClient.post.mockImplementation(async () => {
      clases = [
        { ...clase, cuposDisponibles: 4 },
      ];

      reservas = [
        {
          id: 21,
          socio,
          claseGrupal: clases[0],
          fechaReserva: '2026-12-04',
          estado: 'CONFIRMADA',
        },
      ];

      return { data: reservas[0] };
    });

    render(<ReservasPage />);

    await seleccionarDatos(user);

    await user.click(
      screen.getByRole('button', {
        name: 'Reservar Cupo',
      })
    );

    expect(
      await screen.findByText(
        'Reserva confirmada correctamente. Se ha descontado un cupo.'
      )
    ).toBeInTheDocument();

    expect(apiClient.post).toHaveBeenCalledWith(
      '/reservas',
      {
        socio: { id: 1 },
        claseGrupal: { id: 10 },
      }
    );

    expect(
      await screen.findByRole('cell', {
        name: 'Socio de prueba',
      })
    ).toBeInTheDocument();

    const filaClase = await screen.findByRole('row', {
      name: /Spinning.*Instructor de prueba/,
    });

    expect(
      within(filaClase).getByRole('cell', {
        name: '4',
      })
    ).toBeInTheDocument();
  });

  it('cancela una reserva y devuelve un cupo', async () => {
    const user = userEvent.setup();

    const confirmar = vi
      .spyOn(window, 'confirm')
      .mockReturnValue(true);

    try {
      apiClient.patch.mockImplementation(async () => {
        clases = [
          { ...clase, cuposDisponibles: 6 },
        ];

        reservas = [
          {
            ...reservas[0],
            estado: 'CANCELADA',
          },
        ];

        return { data: reservas[0] };
      });

      render(<ReservasPage />);

      await user.click(
        await screen.findByRole('button', {
          name: 'Cancelar',
          exact: true,
        })
      );

      expect(
        await screen.findByText(
          'Reserva cancelada correctamente. Se ha liberado un cupo.'
        )
      ).toBeInTheDocument();

      expect(apiClient.patch).toHaveBeenCalledWith(
        '/reservas/20/cancelar'
      );

      expect(
        await screen.findByText('CANCELADA')
      ).toBeInTheDocument();

      const filaClase = await screen.findByRole('row', {
        name: /Spinning.*Instructor de prueba/,
      });

      expect(
        within(filaClase).getByRole('cell', {
          name: '6',
        })
      ).toBeInTheDocument();
    } finally {
      confirmar.mockRestore();
    }
  });

  it('muestra un error cuando el socio está suspendido', async () => {
    const user = userEvent.setup();

    socios = [
      {
        ...socio,
        estadoMembresia: 'SUSPENDIDO',
      },
    ];

    reservas = [];

    const error = new Error(
      'No se puede reservar con la membresía suspendida'
    );

    error.response = { status: 400 };

    apiClient.post.mockRejectedValue(error);

    render(<ReservasPage />);

    await seleccionarDatos(user);

    await user.click(
      screen.getByRole('button', {
        name: 'Reservar Cupo',
      })
    );

    expect(
      await screen.findByText(
        'No se puede reservar con la membresía suspendida'
      )
    ).toBeInTheDocument();

    expect(apiClient.post).toHaveBeenCalledTimes(1);

    expect(
      screen.getByText('No hay reservas registradas.')
    ).toBeInTheDocument();
  });

  it('muestra un error cuando no hay cupos disponibles', async () => {
    const user = userEvent.setup();

    clases = [
      { ...clase, cuposDisponibles: 0 },
    ];

    reservas = [];

    const error = new Error(
      'No hay cupos disponibles'
    );

    error.response = { status: 400 };

    apiClient.post.mockRejectedValue(error);

    render(<ReservasPage />);

    await seleccionarDatos(user);

    await user.click(
      screen.getByRole('button', {
        name: 'Reservar Cupo',
      })
    );

    expect(
      await screen.findByText(
        'No hay cupos disponibles',
        { exact: true }
      )
    ).toBeInTheDocument();

    expect(apiClient.post).toHaveBeenCalledTimes(1);

    expect(
      screen.getByText('No hay reservas registradas.')
    ).toBeInTheDocument();
  });
});
