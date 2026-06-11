import { Sequelize } from 'sequelize';

// Se inicializa la instancia de Sequelize usando el dialecto SQLite
const sequelize = new Sequelize({
  dialect: 'sqlite',
  // Ruta relativa apuntando a datos/db.sqlite
  storage: './datos/db.sqlite',
  // Opcional: deshabilita el logging en consola de las consultas SQL
  logging: false, 
});

export default sequelize;
