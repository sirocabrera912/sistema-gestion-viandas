import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

class Menu extends Model {}

Menu.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El nombre del menú es requerido.' }
    }
  },
  descripcion: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fecha: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    validate: {
      isDate: { msg: 'Debe ingresar una fecha válida (YYYY-MM-DD).' }
    }
  },
  tipo: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isIn: {
        args: [['clasico', 'vegetariano', 'vegano', 'sin_tacc']],
        msg: 'El tipo de menú ingresado no es válido.'
      }
    }
  },
  precio: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      isDecimal: true,
      min: {
        args: [0],
        msg: 'El precio no puede ser un valor negativo.'
      }
    }
  },
  cupoDiario: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      isInt: { msg: 'El cupo debe ser un número entero.' },
      min: {
        args: [0],
        msg: 'El cupo diario no puede ser negativo.'
      }
    }
  },
  activo: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  }
}, {
  sequelize,
  modelName: 'Menu',
  tableName: 'menus',
  timestamps: false
});

export default Menu;