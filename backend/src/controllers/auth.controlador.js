// controladores/auth.controlador.js
import jwt from 'jsonwebtoken';
import servicioAuth from '../services/servicioAuth.js';

class AuthController {
  register = async (req, res, next) => {
    try {
      const nuevoUsuario = await servicioAuth.register(req.body);
      res.status(201).json(nuevoUsuario);
    } catch (error) {
      next(error); // Delega el error al manejador global
    }
  };

  login = async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const { accessToken, refreshToken, usuario } = await servicioAuth.login(email, password);

      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'Strict',
        maxAge: 7 * 24 * 60 * 60 * 1000
      });

      res.json({
        accessToken,
        usuario: { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol }
      });
    } catch (error) {
      next(error);
    }
  };

  logout = async (req, res, next) => {
    try {
      res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'Strict'
      });
      res.status(200).json({ mensaje: 'Sesión cerrada correctamente.' });
    } catch (error) {
      next(error);
    }
  };

  refresh = async (req, res, next) => {
    try {
      const refreshToken = req.cookies.refreshToken;
      
      // Llamamos al servicio de autenticación para resolver el refresco
      const { accessToken } = await servicioAuth.refresh(refreshToken);
      
      res.json({ accessToken });
    } catch (error) {
      next(error); // El middleware de errores responderá con status 401 o 403 según corresponda
    }
  };
}

export default new AuthController();