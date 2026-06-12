import bcrypt from 'bcryptjs';
import repositorioUsuario from '../repositorios/repositorioUsuario.js';

//Registra un nuevo usuario en el sistema utilizando el repositorio.
const register = async (data) => {
  const { password, email, ...userData } = data;

  if (!password || password.trim() === '') {
    throw new ValidationError('La contraseña es requerida');
  }

  // 1. Verificar si el email ya está registrado en el sistema
  // Se busca en todo el modelo para garantizar unicidad absoluta
  const existingEmail = await repositorioUsuario.obtenerCualquieraPorEmail(email);
  if (existingEmail) {
    throw new ValidationError('El correo electrónico ya se encuentra registrado');
  }

  // 2. Encriptar la contraseña 
  const hashedPassword = await bcrypt.hash(password, 12);

  // 3. Crear el registro en la base de datos mapeando 'passwordHash'
  const newUser = await repositorioUsuario.crear({
    nombre: userData.nombre,
    email: email,
    passwordHash: hashedPassword,
    rol: userData.rol || 'usuario',
    activo: true
  });

  // 4. Retornar el objeto plano de Sequelize sin datos sensibles
  const usuarioPlano = newUser.toJSON();
  delete usuarioPlano.passwordHash; // Protegemos el hash antes de enviarlo al exterior

  return usuarioPlano;
};

// Valida las credenciales de un usuario activo para permitir el inicio de sesión.
const login = async (email, password) => {
  if (!email || !password) {
    throw new UnauthorizedError('Credenciales inválidas');
  }

  // 1. Buscar el usuario activo por su dirección de email utilizando el repositorio concreto
  const user = await repositorioUsuario.obtenerPorEmail(email);
  if (!user) {
    throw new UnauthorizedError('Credenciales inválidas');
  }

  // 2. Verificar correspondencia de contraseña contra 'passwordHash'
  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new UnauthorizedError('Credenciales inválidas');
  }

  return user;
};

export default { register, login };