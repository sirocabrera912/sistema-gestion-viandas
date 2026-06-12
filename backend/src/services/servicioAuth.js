// servicios/servicioAuth.js
import bcrypt from 'bcryptjs';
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

    const user = await repositorioUsuario.obtenerPorEmail(email);
    if (!user) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    return user;
  };
}

export default new ServicioAuth();