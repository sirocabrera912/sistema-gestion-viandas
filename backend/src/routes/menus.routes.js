// routes/menus.routes.js
import { Router } from 'express';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import menusControlador from '../controllers/menus.controlador.js';

const router = Router();

router.get('/', authenticateToken, menusControlador.obtenerTodos);

export default router;