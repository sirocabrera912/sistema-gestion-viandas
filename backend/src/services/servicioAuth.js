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
  // Definido como función flecha para proteger el contexto de 'this'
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

  // Definido como función flecha para proteger el contexto de 'this'
  login = async (email, password) => {
    if (!email || !password) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    // 1. Buscar el usuario activo por su dirección de email utilizando el repositorio
    const user = await repositorioUsuario.obtenerPorEmail(email);
    if (!user || !user.activo) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    // 2. Verificar correspondencia de contraseña contra 'passwordHash'
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    // 3. Generar el Access Token (JWT firmado, dura 15 minutos)
    const accessToken = jwt.sign(
      { id: user.id, email: user.email, rol: user.rol, nombre: user.nombre },
      process.env.JWT_SECRET || 'c1a3v3_s3cr3t_d3s_acc3ss_t0k3n_2026',
      { expiresIn: '15m' }
    );

    // 4. Generar el Refresh Token (JWT firmado, dura 7 días)
    const refreshToken = jwt.sign(
      { id: user.id },
      process.env.JWT_REFRESH_SECRET || 'c1a3v3_s3cr3t_d3s_r3fr3sh_t0k3n_2026',
      { expiresIn: '7d' }
    );

    // 5. Retornar el objeto estructurado para que el controlador lo reciba con éxito
    return { 
      accessToken, 
      refreshToken, 
      usuario: user 
    };
  };
}

export default new ServicioAuth();