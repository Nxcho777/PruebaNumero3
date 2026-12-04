
import apiClient from './axiosConfig';

export const crearServicioCrud = (recurso) => ({
  listar: async () => {
    const { data } = await apiClient.get(`/${recurso}`);
    return data;
  },

  obtenerPorId: async (id) => {
    const { data } = await apiClient.get(`/${recurso}/${id}`);
    return data;
  },

  crear: async (payload) => {
    const { data } = await apiClient.post(`/${recurso}`, payload);
    return data;
  },

  actualizar: async (id, payload) => {
    const { data } = await apiClient.put(`/${recurso}/${id}`, payload);
    return data;
  },

  eliminar: async (id) => {
    await apiClient.delete(`/${recurso}/${id}`);
  },
});

// CU-01: Gestión de sucursales
export const sucursalService = crearServicioCrud('sucursales');

// CU-02: Planes de membresía
export const planService = crearServicioCrud('planes');

// CU-03: Gestión de socios
const sociosCrud = crearServicioCrud('socios');

export const socioService = {
  listar: sociosCrud.listar,
  crear: sociosCrud.crear,

  cambiarEstado: async (id, valor) => {
    const { data } = await apiClient.patch(
      `/socios/${id}/estado`,
      null,
      { params: { valor } }
    );
    return data;
  },
};

// CU-04: Reservas de clases
const reservasCrud = crearServicioCrud('reservas');

export const reservaService = {
  listar: reservasCrud.listar,
  crear: reservasCrud.crear,

  cancelar: async (id) => {
    const { data } = await apiClient.patch(
      `/reservas/${id}/cancelar`
    );
    return data;
  },
};

// Servicio adicional: Clases grupales
const clasesCrud = crearServicioCrud('clases');

export const claseService = {
  listar: clasesCrud.listar,
  obtenerPorId: clasesCrud.obtenerPorId,
};