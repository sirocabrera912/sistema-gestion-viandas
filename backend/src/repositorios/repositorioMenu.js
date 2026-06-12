// repositorios/repositorioMenu.js
import RepositorioBase from './repositorioBase.js';
import Menu from '../modelos/menu.js';
import { Op } from 'sequelize';

class RepositorioMenu extends RepositorioBase {
  constructor() {
    super(Menu);
  }

  //Recupera menús activos para una fecha determinada
  async obtenerDisponiblesPorFecha(fecha, tipo = null) {
    const query = {
      fecha,
      activo: true
    };
    if (tipo) {
      query.tipo = tipo;
    }
    return await this.modelo.findAll({
      where: query,
      order: [['nombre', 'ASC']]
    });
  }
}

export default new RepositorioMenu();