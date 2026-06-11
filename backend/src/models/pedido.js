import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';
// Importamos los modelos relacionados
import Menu from './menu.js';
import Usuario from './usuario.js';

class Pedido extends Model {}

Pedido.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  menuId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Menu,
      key: 'id'
    }
  },
  usuarioId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Usuario,
      key: 'id'
    }
  },
  fecha: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    validate: {
      isDate: { msg: 'Debe registrar una fecha válida de retiro/entrega.' }
    }
  },
  cantidad: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      isInt: true,
      min: {
        args: [1],
        msg: 'La cantidad del pedido debe ser al menos de 1 unidad.'
      }
    }
  },
  turnoEntrega: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isIn: {
        args: [['almuerzo', 'cena']],
        msg: 'Turno de entrega no válido (debe ser almuerzo o cena).'
      }
    }
  },
  direccion: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Debe especificar un punto de retiro o dirección de entrega.' }
    }
  },
  total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  estado: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'pendiente',
    validate: {
      isIn: {
        args: [['pendiente', 'confirmado', 'cancelado', 'entregado']],
        msg: 'Estado de pedido no válido.'
      }
    }
  },
  observaciones: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  sequelize,
  modelName: 'Pedido',
  tableName: 'pedidos',
  timestamps: false
});

export default Pedido;