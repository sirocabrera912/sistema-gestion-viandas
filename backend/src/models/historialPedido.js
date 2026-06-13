import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';
// Importamos los modelos relacionados
import Pedido from './pedido.js';
import Usuario from './usuario.js';

class HistorialPedido extends Model {}

HistorialPedido.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  pedidoId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Pedido,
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
  accion: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isIn: {
        args: [['creacion', 'edicion', 'confirmacion', 'cancelacion', 'entrega']],
        msg: 'La acción registrada no coincide con los estados permitidos.'
      }
    }
  },
  fechaHora: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'fecha_hora'
  },
  // Almacenamos el estado anterior y nuevo serializados como JSON en formato de texto
  valorAnterior: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'valor_anterior',
    validate: { // <-- AGREGAR ESTA LLAVE
      esJSON(value) {
        if (value) {
          try {
            JSON.parse(value);
          } catch (e) {
            throw new Error('El valor anterior debe ser una cadena JSON válida.');
          }
        }
      }
    }
  },
  valorNuevo: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'valor_nuevo',
    validate: {
      // Validador personalizado para asegurar que sea un formato JSON correcto
      esJSON(value) {
        if (value) {
          try {
            JSON.parse(value);
          } catch (e) {
            throw new Error('El valor nuevo debe ser una cadena JSON válida.');
          }
        }
      }
    }
  }
}, {
  sequelize,
  modelName: 'HistorialPedido',
  tableName: 'historial_pedidos',
  timestamps: false
});

export default HistorialPedido;