
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { sucursalService } from '../api/entidadService';
import CrudEntidadPage from '../pages/CrudEntidadPage';

vi.mock('../api/entidadService', () => ({
  sucursalService: {
    listar: vi.fn(),
    crear: vi.fn(),
    eliminar: vi.fn(),
  },
}));

describe('CU-01 - Gestión de sucursales', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('renderiza la lista de sucursales', async () => {
    sucursalService.listar.mockResolvedValueOnce([
      {
        id: 1,
        nombre: 'Sede Central',
        comuna: 'Santiago',
        direccion: 'Av. Alameda 100',
      },
    ]);

    render(<CrudEntidadPage />);

    expect(
      await screen.findByText('Sede Central')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Santiago')
    ).toBeInTheDocument();
  });

  it('registra una sucursal y actualiza la tabla', async () => {
    const user = userEvent.setup();

    const nuevaSucursal = {
      nombre: 'Sede Sur',
      comuna: 'Puerto Montt',
      direccion: 'Avenida Principal 123',
    };

    sucursalService.listar
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { id: 2, ...nuevaSucursal },
      ]);

    sucursalService.crear.mockResolvedValueOnce({
      id: 2,
      ...nuevaSucursal,
    });

    render(<CrudEntidadPage />);

    await screen.findByText('No hay registros disponibles.');

    await user.type(
      screen.getByLabelText(/Nombre/i),
      nuevaSucursal.nombre
    );

    await user.type(
      screen.getByLabelText(/Comuna/i),
      nuevaSucursal.comuna
    );

    await user.type(
      screen.getByLabelText(/Dirección/i),
      nuevaSucursal.direccion
    );

    await user.click(
      screen.getByRole('button', {
        name: /Guardar Registro/i,
      })
    );

    await waitFor(() => {
      expect(sucursalService.crear)
        .toHaveBeenCalledWith(nuevaSucursal);
    });

    expect(
      await screen.findByText('Sede Sur')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Sucursal registrada correctamente.')
    ).toBeInTheDocument();
  });

  it('elimina una sucursal y actualiza la tabla', async () => {
    const user = userEvent.setup();

    sucursalService.listar
      .mockResolvedValueOnce([
        {
          id: 1,
          nombre: 'Sucursal de prueba',
          comuna: 'Puerto Montt',
          direccion: 'Av. Principal 123',
        },
      ])
      .mockResolvedValueOnce([]);

    sucursalService.eliminar.mockResolvedValueOnce();

    render(<CrudEntidadPage />);

    await screen.findByText('Sucursal de prueba');

    await user.click(
      screen.getByRole('button', {
        name: /Eliminar/i,
      })
    );

    await waitFor(() => {
      expect(sucursalService.eliminar)
        .toHaveBeenCalledWith(1);
    });

    expect(
      await screen.findByText('No hay registros disponibles.')
    ).toBeInTheDocument();

    expect(
      screen.queryByText('Sucursal de prueba')
    ).not.toBeInTheDocument();
  });

  it('muestra una alerta cuando el backend rechaza la operación', async () => {
    const user = userEvent.setup();

    sucursalService.listar.mockResolvedValueOnce([]);

    sucursalService.crear.mockRejectedValueOnce(
      new Error('El nombre de la sede es obligatorio')
    );

    render(<CrudEntidadPage />);

    await screen.findByText('No hay registros disponibles.');

    await user.click(
      screen.getByRole('button', {
        name: /Guardar Registro/i,
      })
    );

    const alerta = await screen.findByRole('alert');

    expect(alerta).toHaveTextContent(
      'El nombre de la sede es obligatorio'
    );
  });
});
