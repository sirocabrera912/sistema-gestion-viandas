// controladores/pedidos.controlador.js
import servicioPedido from '../services/servicioPedido.js';
import repositorioPedido from '../repositorios/repositorioPedido.js';
import repositorioHistorial from '../repositorios/repositorioHistorialPedido.js';

class PedidosController {
  crear = async (req, res, next) => {
    try {
      const nuevo = await servicioPedido.crearPedido(req.body, req.user.id);
      res.status(201).json(nuevo);
    } catch (error) {
      next(error);
    }
  };

  editar = async (req, res, next) => {
    try {
      const esAdmin = req.user.rol === 'admin';
      const actualizado = await servicioPedido.editarPedido(req.params.id, req.body, req.user.id, esAdmin);
      res.json(actualizado);
    } catch (error) {
      next(error);
    }
  };

  cancelar = async (req, res, next) => {
    try {
      const esAdmin = req.user.rol === 'admin';
      const cancelado = await servicioPedido.cancelarPedido(req.params.id, req.user.id, esAdmin);
      res.json(cancelado);
    } catch (error) {
      next(error);
    }
  };

  confirmar = async (req, res, next) => {
    try {
      const confirmado = await servicioPedido.confirmarPedido(req.params.id, req.user.id);
      res.json(confirmado);
    } catch (error) {
      next(error);
    }
  };

  entregar = async (req, res, next) => {
    try {
      const entregado = await servicioPedido.entregarPedido(req.params.id, req.user.id);
      res.json(entregado);
    } catch (error) {
      next(error);
    }
  };

  obtenerTodos = async (req, res, next) => {
    try {
      const esAdmin = req.user.rol === 'admin';
      
      const queryParams = {
        ...req.query,
        usuarioId: esAdmin ? req.query.usuarioId : req.user.id
      };

      const resultado = await repositorioPedido.obtenerPedidosConFiltros(queryParams);
      res.json(resultado);
    } catch (error) {
      next(error);
    }
  };

  obtenerResumen = async (req, res, next) => {
    try {
      const resumen = await repositorioPedido.obtenerMétricasAgregadas();
      res.json(resumen);
    } catch (error) {
      next(error);
    }
  };

  obtenerPorId = async (req, res, next) => {
    try {
      const pedido = await repositorioPedido.obtenerPorId(req.params.id, {
        include: ['menu', 'usuario']
      });

      if (!pedido) throw new Error('PedidoInexistente');

      if (req.user.rol !== 'admin' && Number(pedido.usuarioId) !== Number(req.user.id)) {
        throw new Error('SinPermisos');
      }

      res.json(pedido);
    } catch (error) {
      next(error);
    }
  };

  obtenerHistorial = async (req, res, next) => {
    try {
      const pedido = await repositorioPedido.obtenerPorId(req.params.id);
      if (!pedido) throw new Error('PedidoInexistente');

      if (req.user.rol !== 'admin' && Number(pedido.usuarioId) !== Number(req.user.id)) {
        throw new Error('SinPermisos');
      }

      const historial = await repositorioHistorial.obtenerPorPedidoId(req.params.id);
      res.json(historial);
    } catch (error) {
      next(error);
    }
  };
}

export default new PedidosController();