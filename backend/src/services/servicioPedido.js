// servicios/servicioPedido.js
import sequelize from '../config/database.js';
import repositorioPedido from '../repositorios/repositorioPedido.js';
import repositorioMenu from '../repositorios/repositorioMenu.js';
import repositorioHistorial from '../repositorios/repositorioHistorialPedido.js';

class ServicioPedido {
  // Método definido como función flecha para asegurar que 'this' apunte siempre a ServicioPedido
  calcularCupoDisponible = async (menuId, fecha, pedidoIdExcluir = null, transaction = null) => {
    const menu = await repositorioMenu.obtenerPorId(menuId, { transaction });
    if (!menu) {
      throw new Error('MenuInexistente');
    }

    const cantidadOcupada = await repositorioPedido.calcularSumaCantidadesCupo(menuId, fecha, {
      excludePedidoId: pedidoIdExcluir,
      transaction
    });

    return menu.cupoDiario - cantidadOcupada;
  };

  // Método definido como función flecha
  crearPedido = async (datos, usuarioId) => {
    const { menuId, fecha, cantidad, turnoEntrega, puntoRetiro, observaciones } = datos;

    if (!cantidad || cantidad <= 0) {
      throw new Error('CantidadInvalida');
    }

    const t = await sequelize.transaction();

    try {
      const menu = await repositorioMenu.obtenerPorId(menuId, { transaction: t });
      
      if (!menu) throw new Error('MenuInexistente');
      if (!menu.activo) throw new Error('MenuInactivo');
      if (menu.fecha !== fecha) throw new Error('FechaNoDisponible');

      // Se invoca mediante 'this' con absoluta seguridad de contexto
      const cupoDisponible = await this.calcularCupoDisponible(menuId, fecha, null, t);

      if (cupoDisponible < cantidad) {
        throw new Error('CupoInsuficiente');
      }

      const total = cantidad * menu.precio;

      const nuevoPedido = await repositorioPedido.crear({
        menuId,
        usuarioId,
        fecha,
        cantidad,
        turnoEntrega,
        direccion: puntoRetiro || datos.direccion,
        observaciones,
        estado: 'pendiente',
        total
      }, { transaction: t });

      await repositorioHistorial.crear({
        pedidoId: nuevoPedido.id,
        usuarioId: usuarioId,
        accion: 'creacion',
        valorNuevo: JSON.stringify(nuevoPedido.toJSON())
      }, { transaction: t });

      await t.commit();
      return nuevoPedido;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  };

  // Método definido como función flecha
  editarPedido = async (id, datos, usuarioId, esAdmin) => {
    const t = await sequelize.transaction();
    try {
      const pedido = await repositorioPedido.obtenerPorId(id, { transaction: t });
      if (!pedido) throw new Error('PedidoInexistente');

      if (['cancelado', 'entregado'].includes(pedido.estado)) {
        throw new Error('TransicionDeEstadoNoPermitida');
      }

      if (!esAdmin && Number(pedido.usuarioId) !== Number(usuarioId)) {
        throw new Error('SinPermisos');
      }

      const valorAnterior = JSON.stringify(pedido.toJSON());

      let nuevoTotal = pedido.total;
      let nuevaCantidad = pedido.cantidad;

      if (datos.cantidad !== undefined && datos.cantidad !== pedido.cantidad) {
        nuevaCantidad = datos.cantidad;
        if (nuevaCantidad <= 0) throw new Error('CantidadInvalida');

        const cupoDisponible = await this.calcularCupoDisponible(pedido.menuId, pedido.fecha, id, t);
        if (nuevaCantidad > cupoDisponible) throw new Error('CupoInsuficiente');

        const menu = await repositorioMenu.obtenerPorId(pedido.menuId, { transaction: t });
        nuevoTotal = nuevaCantidad * menu.precio;
      }

      const datosActualizar = {
        cantidad: nuevaCantidad,
        total: nuevoTotal,
      };

      if (datos.turnoEntrega !== undefined) datosActualizar.turnoEntrega = datos.turnoEntrega;
      if (datos.puntoRetiro !== undefined || datos.direccion !== undefined) {
        datosActualizar.direccion = datos.puntoRetiro || datos.direccion;
      }
      if (datos.observaciones !== undefined) datosActualizar.observaciones = datos.observaciones;

      const pedidoActualizado = await repositorioPedido.actualizar(id, datosActualizar, { transaction: t });

      await repositorioHistorial.crear({
        pedidoId: pedido.id,
        usuarioId,
        accion: 'edicion',
        valorAnterior,
        valorNuevo: JSON.stringify(pedidoActualizado.toJSON())
      }, { transaction: t });

      await t.commit();
      return pedido;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  };

  // Método definido como función flecha
  cancelarPedido = async (id, usuarioId, esAdmin) => {
    const t = await sequelize.transaction();
    try {
      const pedido = await repositorioPedido.obtenerPorId(id, { transaction: t });
      if (!pedido) throw new Error('PedidoInexistente');

      if (['cancelado', 'entregado'].includes(pedido.estado)) {
        throw new Error('TransicionDeEstadoNoPermitida');
      }

      if (!esAdmin && Number(pedido.usuarioId) !== Number(usuarioId)) {
        throw new Error('SinPermisos');
      }

      const valorAnterior = JSON.stringify(pedido.toJSON());

      const pedidoActualizado = await repositorioPedido.actualizar(id, { estado: 'cancelado' }, { transaction: t });

      await repositorioHistorial.crear({
        pedidoId: pedido.id,
        usuarioId,
        accion: 'cancelacion',
        valorAnterior,
        valorNuevo: JSON.stringify(pedidoActualizado.toJSON())
      }, { transaction: t });

      await t.commit();
      return pedido;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  };

  // Método definido como función flecha
  confirmarPedido = async (id, usuarioId) => {
    const t = await sequelize.transaction();
    try {
      const pedido = await repositorioPedido.obtenerPorId(id, { transaction: t });
      if (!pedido) throw new Error('PedidoInexistente');

      if (pedido.estado !== 'pendiente') {
        throw new Error('TransicionDeEstadoNoPermitida');
      }

      const valorAnterior = JSON.stringify(pedido.toJSON());

      const pedidoActualizado = await repositorioPedido.actualizar(id, { estado: 'confirmado' }, { transaction: t });

      await repositorioHistorial.crear({
        pedidoId: pedido.id,
        usuarioId,
        accion: 'confirmacion',
        valorAnterior,
        valorNuevo: JSON.stringify(pedidoActualizado.toJSON())
      }, { transaction: t });

      await t.commit();
      return pedido;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  };

  // Método definido como función flecha
  entregarPedido = async (id, usuarioId) => {
    const t = await sequelize.transaction();
    try {
      const pedido = await repositorioPedido.obtenerPorId(id, { transaction: t });
      if (!pedido) throw new Error('PedidoInexistente');

      if (pedido.estado !== 'confirmado') {
        throw new Error('TransicionDeEstadoNoPermitida');
      }

      const valorAnterior = JSON.stringify(pedido.toJSON());

      const pedidoActualizado = await repositorioPedido.actualizar(id, { estado: 'entregado' }, { transaction: t });

      await repositorioHistorial.crear({
        pedidoId: pedido.id,
        usuarioId,
        accion: 'entrega',
        valorAnterior,
        valorNuevo: JSON.stringify(pedidoActualizado.toJSON())
      }, { transaction: t });

      await t.commit();
      return pedido;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  };
}

// Exportamos la instancia única (Singleton)
export default new ServicioPedido();