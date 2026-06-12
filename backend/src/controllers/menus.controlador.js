// controladores/menus.controlador.js
import repositorioMenu from '../repositorios/repositorioMenu.js';

class MenusController {
  obtenerTodos = async (req, res, next) => {
    try {
      const { count, rows } = await repositorioMenu.obtenerTodos({ limite: 100 });
      res.json(rows);
    } catch (error) {
      next(error);
    }
  };
}

export default new MenusController();