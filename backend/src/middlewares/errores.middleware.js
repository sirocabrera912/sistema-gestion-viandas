// middlewares/errores.middleware.js

export default function erroresMiddleware(err, req, res, next) {
  // Logueamos la traza del error internamente para depuración
  console.error('[Error Detectado]:', err);

  // 1. Errores de negocio e integridad lanzados desde los servicios
  const mapaErroresNegocio = {
    MenuInexistente: { status: 404, mensaje: 'El menú seleccionado no existe.' },
    MenuInactivo: { status: 400, mensaje: 'El menú seleccionado no se encuentra activo.' },
    FechaNoDisponible: { status: 400, mensaje: 'El menú no está disponible para la fecha seleccionada.' },
    CupoInsuficiente: { status: 400, mensaje: 'No hay cupo disponible para el menú seleccionado.' },
    PedidoInexistente: { status: 404, mensaje: 'El pedido solicitado no existe.' },
    TransicionDeEstadoNoPermitida: { status: 400, mensaje: 'La transición de estado solicitada no está permitida.' },
    SinPermisos: { status: 403, mensaje: 'Acceso denegado: No posees permisos sobre este recurso.' },
    CantidadInvalida: { status: 400, mensaje: 'La cantidad de viandas debe ser un número entero mayor a cero.' },
    ValidationError: { status: 400, mensaje: err.message },
    UnauthorizedError: { status: 401, mensaje: err.message }
  };

  if (mapaErroresNegocio[err.message] || mapaErroresNegocio[err.name]) {
    const errorConfig = mapaErroresNegocio[err.message] || mapaErroresNegocio[err.name];
    return res.status(errorConfig.status).json({ error: errorConfig.mensaje });
  }

  // 2. Errores de validación nativos de Sequelize (Constraints / Validates)
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({ error: err.errors[0].message });
  }

  // 3. Red de seguridad: Errores no controlados (Ej: fallas de base de datos física)
  // No exponemos detalles internos (stack trace) al cliente para evitar reconocimiento de vulnerabilidades
  res.status(500).json({ error: 'Ocurrió un inconveniente interno en el servidor.' });
}