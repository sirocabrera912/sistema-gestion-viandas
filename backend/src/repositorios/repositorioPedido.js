// repositorios/repositorioPedido.js
import RepositorioBase from './repositorioBase.js';
import Pedido from '../modelos/pedido.js';
import Menu from '../modelos/menu.js';
import Usuario from '../modelos/usuario.js';
import { Op } from 'sequelize';

class RepositorioPedido extends RepositorioBase {
  constructor() {
    super(Pedido);
  }

  //Obtiene listado paginado y filtrado de pedidos con sus relaciones correspondientes.
  async obtenerPedidosConFiltros({
    fecha,
    estado,
    menuId,
    tipo,
    usuarioId, // opcional para limitar consulta al propio usuario
    pagina = 1,
    limite = 10,
    sortBy = 'id',
    order = 'ASC'
  } = {}) {
    const where = {};

    if (fecha) where.fecha = fecha;
    if (estado) where.estado = estado;
    if (menuId) where.menuId = menuId;
    if (usuarioId) where.usuarioId = usuarioId;

    const include = [
      {
        model: Menu,
        as: 'menu',
        attributes: ['id', 'nombre', 'tipo', 'precio', 'cupoDiario', 'activo']
      },
      {
        model: Usuario,
        as: 'usuario',
        attributes: ['id', 'nombre', 'email', 'rol']
      }
    ];

    // Si se filtra por tipo de menú, agregamos la condición dentro del include
    if (tipo) {
      include[0].where = { tipo };
    }

    return await this.modelo.findAndCountAll({
      limit: parseInt(limite),
      offset: (parseInt(pagina) - 1) * parseInt(limite),
      where,
      include,
      order: [[sortBy, order.toUpperCase()]]
    });
  }

  //Calcula la suma de cantidades asignadas a un menú en una fecha que consumen cupo (pendiente y confirmado).
   
  async calcularSumaCantidadesCupo(menuId, fecha, { excludePedidoId = null, transaction } = {}) {
    const query = {
      menuId,
      fecha,
      estado: { [Op.in]: ['pendiente', 'confirmado'] }
    };

    if (excludePedidoId) {
      query.id = { [Op.ne]: excludePedidoId };
    }

    return await this.modelo.sum('cantidad', { where: query, transaction }) || 0;
  }

  //Obtiene la sumatoria de métricas agregadas agrupadas por estado o fecha para el panel de administración.
  async obtenerMétricasAgregadas() {
    return await this.modelo.findAll({
      attributes: [
        'estado',
        [this.modelo.sequelize.fn('COUNT', this.modelo.sequelize.col('id')), 'cantidadPedidos'],
        [this.modelo.sequelize.fn('SUM', this.modelo.sequelize.col('total')), 'montoEstimado']
      ],
      group: ['estado']
    });
  }
}

export default new RepositorioPedido();