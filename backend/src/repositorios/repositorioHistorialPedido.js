// repositorios/repositorioHistorial.js
import RepositorioBase from './repositorioBase.js';
import HistorialPedido from '../modelos/historialPedido.js';
import Usuario from '../modelos/usuario.js';

class RepositorioHistorial extends RepositorioBase {
  constructor() {
    super(HistorialPedido);
  }

  //Obtiene la cronología de cambios de un pedido específico, incluyendo datos del operador.

  async obtenerPorPedidoId(pedidoId) {
    return await this.modelo.findAll({
      where: { pedidoId },
      include: [
        {
          model: Usuario,
          as: 'usuario',
          attributes: ['id', 'nombre', 'rol']
        }
      ],
      order: [['fechaHora', 'DESC']]
    });
  }
}

export default new RepositorioHistorial();