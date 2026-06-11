import Usuario from './usuario.js';
import Pedido from './pedido.js';
import Menu from './menu.js';
import HistorialPedido from './historialPedido.js';

// Relaciones de Usuario
Usuario.hasMany(Pedido, { foreignKey: 'usuarioId', as: 'pedidos' });
Pedido.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' });

Usuario.hasMany(HistorialPedido, { foreignKey: 'usuarioId', as: 'historiales' });
HistorialPedido.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' });

// Relaciones de Menu
Menu.hasMany(Pedido, { foreignKey: 'menuId', as: 'pedidos' });
Pedido.belongsTo(Menu, { foreignKey: 'menuId', as: 'menu' });

// Relaciones de Pedido
Pedido.hasMany(HistorialPedido, { foreignKey: 'pedidoId', as: 'historial' });
HistorialPedido.belongsTo(Pedido, { foreignKey: 'pedidoId', as: 'pedido' });