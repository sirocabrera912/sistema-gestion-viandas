import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import repositorioUsuario from '../repositorios/repositorioUsuario.js';

// Clases de errores personalizadas
class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
    this.status = 400;
  }
}

class UnauthorizedError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UnauthorizedError';
    this.status = 401;
  }
}

class ServicioAuth {
  // 1. Método Register
  register = async (data) => {
    const { password, email, ...userData } = data;

    if (!password || password.trim() === '') {
      throw new ValidationError('La contraseña es requerida');
    }

    const existingEmail = await repositorioUsuario.obtenerPorEmail(email);
    if (existingEmail) {
      throw new ValidationError('El correo electrónico ya se encuentra registrado');
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = await repositorioUsuario.crear({
      nombre: userData.nombre,
      email: email,
      passwordHash: hashedPassword,
      rol: userData.rol || 'usuario',
      activo: true
    });

    const usuarioPlano = newUser.toJSON();
    delete usuarioPlano.passwordHash;

    return usuarioPlano;
  };

  // 2. Método Login
  login = async (email, password) => {
    if (!email || !password) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    const user = await repositorioUsuario.obtenerPorEmail(email);
    if (!user || !user.activo) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    const accessToken = jwt.sign(
      { id: user.id, email: user.email, rol: user.rol, nombre: user.nombre },
      process.env.JWT_SECRET || 'c1a3v3_s3cr3t_d3s_acc3ss_t0k3n_2026',
      { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign(
      { id: user.id },
      process.env.JWT_REFRESH_SECRET || 'c1a3v3_s3cr3t_d3s_r3fr3sh_t0k3n_2026',
      { expiresIn: '7d' }
    );

    return { 
      accessToken, 
      refreshToken, 
      usuario: user 
    };
  };

  // 3. Método Refresh
  refresh = async (refreshToken) => {
    if (!refreshToken) {
      throw new UnauthorizedError('Acceso denegado: No se encontró token de renovación');
    }
    const secretoRefresh = process.env.JWT_REFRESH_SECRET || 'c1a3v3_s3cr3t_d3s_r3fr3sh_t0k3n_2026';
    try {
      // 1. Verificamos la firma del Refresh Token de forma síncrona
      const decoded = jwt.verify(refreshToken, secretoRefresh);
      
      // 2. Buscamos al usuario en la base de datos utilizando el repositorio
      const user = await repositorioUsuario.obtenerPorId(decoded.id);
      if (!user || !user.activo) {
        throw new UnauthorizedError('Acceso denegado: Usuario no encontrado o inactivo');
      }
      
      // 3. Generamos el nuevo Access Token con sus datos actualizados
      const accessToken = jwt.sign(
        { id: user.id, email: user.email, rol: user.rol, nombre: user.nombre },
        process.env.JWT_SECRET || 'c1a3v3_s3cr3t_d3s_acc3ss_t0k3n_2026',
        { expiresIn: '15m' }
      );
      return { accessToken };
    } catch (err) {
      throw new UnauthorizedError('Acceso denegado: Token de renovación inválido o expirado');
    }
  };
} 

export default new ServicioAuth();