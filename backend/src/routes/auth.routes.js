import { Router } from 'express';
import authControlador from '../controllers/auth.controlador.js';

const router = Router();

router.post('/register', authControlador.register);
router.post('/login', authControlador.login);
router.post('/logout', authControlador.logout);
router.post('/refresh', authControlador.refresh);

export default router;