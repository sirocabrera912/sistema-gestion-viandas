import bcrypt from 'bcryptjs';
import Usuario from '../../models/usuario.js';

export async function inicializarUsuarios() {
  console.log('⏳ Creando usuarios de prueba...');

  const salt = await bcrypt.genSalt(10);
  const passwordAdmin = await bcrypt.hash('admin123', salt);
  const passwordUser = await bcrypt.hash('user123', salt);

  const usuarios = await Usuario.bulkCreate([
    {
      nombre: 'Administrador General',
      email: 'admin@dds.com',
      passwordHash: passwordAdmin,
      rol: 'admin',
      activo: true
    },
    {
      nombre: 'Luis Gomez',
      email: 'luis@dds.com',
      passwordHash: passwordUser,
      rol: 'usuario',
      activo: true
    },
    {
      nombre: 'Maria Perez',
      email: 'maria@dds.com',
      passwordHash: passwordUser,
      rol: 'usuario',
      activo: true
    }
  ], { returning: true });

  console.log(`✔ ${usuarios.length} usuarios creados con éxito.`);
  return usuarios; // Retorna el arreglo de usuarios con sus IDs generados
}