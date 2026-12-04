
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { planService } from '../api/entidadService';
import PlanesPage from '../pages/PlanesPage';

vi.mock('../api/entidadService', () => ({
  planService: {
    listar: vi.fn(),
    crear: vi.fn(),
    eliminar: vi.fn(),
  },
}));

describe('CU-02 - Planes de membresía', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const nuevoPlan = {
    nombre: 'Plan Premium',
    precioMensual: 39990,
    clasesSemanalesMax: 5,
  };

  const completarFormulario = async (user) => {
    await user.type(
      screen.getByLabelText(/Nombre del plan/i),
      nuevoPlan.nombre
    );

    await user.type(
      screen.getByLabelText(/Precio mensual/i),
      '39990'
    );

    await user.type(
      screen.getByLabelText(/Máximo de clases semanales/i),
      '5'
    );
  };

  it('renderiza la lista de planes existentes', async () => {
    planService.listar.mockResolvedValueOnce([
      { id: 1, ...nuevoPlan },
    ]);

    render(<PlanesPage />);

    expect(
      await screen.findByText('Plan Premium')
    ).toBeInTheDocument();

    expect(
      screen.getByText('$39.990')
    ).toBeInTheDocument();

    expect(
      screen.getByText('5')
    ).toBeInTheDocument();
  });

  it('registra un plan y actualiza la tabla', async () => {
    const user = userEvent.setup();

    planService.listar
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { id: 1, ...nuevoPlan },
      ]);

    planService.crear.mockResolvedValueOnce({
      id: 1,
      ...nuevoPlan,
    });

    render(<PlanesPage />);

    await screen.findByText('No hay planes disponibles.');

    await completarFormulario(user);

    await user.click(
      screen.getByRole('button', {
        name: /Guardar Plan/i,
      })
    );

    await waitFor(() => {
      expect(planService.crear)
        .toHaveBeenCalledWith(nuevoPlan);
    });

    expect(
      await screen.findByText('Plan Premium')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Plan registrado correctamente.')
    ).toBeInTheDocument();
  });

  it('elimina un plan y actualiza la tabla', async () => {
    const user = userEvent.setup();

    planService.listar
      .mockResolvedValueOnce([
        { id: 1, ...nuevoPlan },
      ])
      .mockResolvedValueOnce([]);

    planService.eliminar.mockResolvedValueOnce();

    render(<PlanesPage />);

    await screen.findByText('Plan Premium');

    await user.click(
      screen.getByRole('button', {
        name: /Eliminar/i,
      })
    );

    await waitFor(() => {
      expect(planService.eliminar)
        .toHaveBeenCalledWith(1);
    });

    expect(
      await screen.findByText('No hay planes disponibles.')
    ).toBeInTheDocument();

    expect(
      screen.queryByText('Plan Premium')
    ).not.toBeInTheDocument();

    expect(
      screen.getByText('Plan eliminado correctamente.')
    ).toBeInTheDocument();
  });

  it('valida que el nombre del plan sea obligatorio', async () => {
    const user = userEvent.setup();

    planService.listar.mockResolvedValueOnce([]);

    render(<PlanesPage />);

    await screen.findByText('No hay planes disponibles.');

    await user.click(
      screen.getByRole('button', {
        name: /Guardar Plan/i,
      })
    );

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(
      'El nombre del plan es obligatorio.'
    );

    expect(planService.crear).not.toHaveBeenCalled();
  });

  it('muestra una alerta cuando el backend rechaza el registro', async () => {
    const user = userEvent.setup();

    planService.listar.mockResolvedValueOnce([]);

    planService.crear.mockRejectedValueOnce(
      new Error('No se pudo registrar el plan')
    );

    render(<PlanesPage />);

    await screen.findByText('No hay planes disponibles.');

    await completarFormulario(user);

    await user.click(
      screen.getByRole('button', {
        name: /Guardar Plan/i,
      })
    );

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(
      'No se pudo registrar el plan'
    );
  });
});
