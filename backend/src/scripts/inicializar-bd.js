import sequelize from '../config/database.js';
import '../models/associations.js';
import { inicializarUsuarios } from './seeders/usuarioSeeder.js';
import { inicializarMenus } from './seeders/menuSeeder.js';
import { inicializarPedidos } from './seeders/pedidoSeeder.js';

(async function inicializarBaseDatos() {
  console.log('⏳ Iniciando inicialización de la Base de Datos...');
  try {
    await sequelize.authenticate();
    console.log('✔ Conexión establecida con la base de datos.');

    await sequelize.sync({ force: true });
    console.log('✔ Estructura de tablas limpia y recreada.');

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