// src/services/pedidoService.js
import api from './api.js';

export const pedidoService = {
  obtenerTodos: async (filtros) => {
    const res = await api.get('/pedidos', { params: filtros });
    return res.data;
  },
  obtenerPorId: async (id) => {
    const res = await api.get(`/pedidos/${id}`);
    return res.data;
  },
  obtenerHistorial: async (id) => {
    const res = await api.get(`/pedidos/${id}/historial`);
    return res.data;
  },
  crear: async (pedido) => {
    const res = await api.post('/pedidos', pedido);
    return res.data;
  },
  actualizar: async (id, pedido) => {
    const res = await api.put(`/pedidos/${id}`, pedido);
    return res.data;
  },
  cancelar: async (id) => {
    const res = await api.patch(`/pedidos/${id}/cancelar`);
    return res.data;
  },
  confirmar: async (id) => {
    const res = await api.patch(`/pedidos/${id}/confirmar`);
    return res.data;
  },
  entregar: async (id) => {
    const res = await api.patch(`/pedidos/${id}/entregar`);
    return res.data;
  },
  obtenerResumen: async () => {
    const res = await api.get('/pedidos/resumen');
    return res.data;
  }
};