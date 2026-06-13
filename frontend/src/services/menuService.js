// src/services/menuService.js
import api from './api.js';

export const menuService = {
  obtenerTodos: async () => {
    const res = await api.get('/menus');
    return res.data;
  }
};