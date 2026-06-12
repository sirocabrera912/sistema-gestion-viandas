import { Router } from 'express';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware.js';
import pedidosControlador from '../controllers/pedidos.controlador.js';

const router = Router();

router.post('/', authenticateToken, authorizeRole('usuario'), pedidosControlador.crear);
router.put('/:id', authenticateToken, pedidosControlador.editar);
router.get('/', authenticateToken, pedidosControlador.obtenerTodos);
router.get('/resumen', authenticateToken, authorizeRole('admin'), pedidosControlador.obtenerResumen);
router.get('/:id', authenticateToken, pedidosControlador.obtenerPorId);
router.get('/:id/historial', authenticateToken, pedidosControlador.obtenerHistorial);
router.patch('/:id/cancelar', authenticateToken, pedidosControlador.cancelar);
router.patch('/:id/confirmar', authenticateToken, authorizeRole('admin'), pedidosControlador.confirmar);
router.patch('/:id/entregar', authenticateToken, authorizeRole('admin'), pedidosControlador.entregar);

export default router;