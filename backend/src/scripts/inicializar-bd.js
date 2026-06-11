import sequelize from '../config/database.js';
import { inicializarUsuarios } from './seeders/usuarioSeeder.js';
import { inicializarMenus } from './seeders/menuSeeder.js';
import { inicializarPedidos } from './seeders/pedidoSeeder.js';

(async function inicializarBaseDatos() {
  console.log('⏳ Iniciando inicialización de la Base de Datos...');
  try {
    // 1. Validar conexión
    await sequelize.authenticate();
    console.log('✔ Conexión establecida con la base de datos.');

    // 2. Recrear tablas
    await sequelize.sync({ force: true });
    console.log('✔ Estructura de tablas limpia y recreada.');

    // 3. Ejecutar seeders secuencialmente pasando las referencias necesarias
    const usuarios = await inicializarUsuarios();
    const menus = await inicializarMenus();
    await inicializarPedidos(usuarios, menus);

    console.log('✅ Base de datos inicializada y poblada correctamente.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Falló la inicialización de la base de datos:', error);
    process.exit(1);
  }
})();