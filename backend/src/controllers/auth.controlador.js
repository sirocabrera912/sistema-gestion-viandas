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
      if (!refreshToken) {
        return res.status(401).json({ error: 'Acceso denegado: No se encontró token de renovación' });
      }

      const secretoRefresh = process.env.JWT_REFRESH_SECRET || 'c1a3v3_s3cr3t_d3s_r3fr3sh_t0k3n_2026';

      jwt.verify(refreshToken, secretoRefresh, (err, decoded) => {
        if (err) {
          return res.status(403).json({ error: 'Acceso denegado: Token de renovación inválido o expirado' });
        }

        const nuevoAccessToken = jwt.sign(
          { id: decoded.id, email: decoded.email, rol: decoded.rol, nombre: decoded.nombre },
          process.env.JWT_SECRET || 'c1a3v3_s3cr3t_d3s_acc3ss_t0k3n_2026',
          { expiresIn: '15m' }
        );

        res.json({ accessToken: nuevoAccessToken });
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new AuthController();