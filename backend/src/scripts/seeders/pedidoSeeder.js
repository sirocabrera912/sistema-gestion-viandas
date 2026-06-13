import Pedido from '../../models/pedido.js';
import HistorialPedido from '../../models/historialPedido.js';

export async function inicializarPedidos(usuarios, menus) {
  console.log('⏳ Creando pedidos de prueba...');

  // Extraemos las referencias por desestructuración
  const [admin, usuario1, usuario2] = usuarios;
  const [menu1, menu2, menu3, menu4, menu5, menu6] = menus;

  const pedidosSemilla = [
    {
      menuId: menu1.id,
      usuarioId: usuario1.id,
      fecha: '2026-06-18',
      cantidad: 2,
      turnoEntrega: 'almuerzo',
      direccion: 'Campus - Buffet',
      total: 2 * menu1.precio,
      estado: 'confirmado',
      observaciones: 'Sin sal'
    },
    {
      menuId: menu1.id,
      usuarioId: usuario2.id,
      fecha: '2026-06-18',
      cantidad: 1,
      turnoEntrega: 'almuerzo',
      direccion: 'Campus - Buffet',
      total: 1 * menu1.precio,
      estado: 'pendiente',
      observaciones: ''
    },
    {
      menuId: menu1.id,
      usuarioId: usuario1.id,
      fecha: '2026-06-18',
      cantidad: 3,
      turnoEntrega: 'cena',
      direccion: 'Av. Siempre Viva 123',
      total: 3 * menu1.precio,
      estado: 'entregado',
      observaciones: 'Entregar caliente'
    },
    {
      menuId: menu2.id,
      usuarioId: usuario2.id,
      fecha: '2026-06-18',
      cantidad: 1,
      turnoEntrega: 'almuerzo',
      direccion: 'Campus - Buffet',
      total: 1 * menu2.precio,
      estado: 'pendiente',
      observaciones: 'Poco picante'
    },
    {
      menuId: menu2.id,
      usuarioId: usuario1.id,
      fecha: '2026-06-18',
      cantidad: 2,
      turnoEntrega: 'cena',
      direccion: 'Av. Colón 450',
      total: 2 * menu2.precio,
      estado: 'cancelado',
      observaciones: ''
    },
    {
      menuId: menu3.id,
      usuarioId: usuario1.id,
      fecha: '2026-06-19',
      cantidad: 4,
      turnoEntrega: 'almuerzo',
      direccion: 'Campus - Buffet',
      total: 4 * menu3.precio,
      estado: 'confirmado',
      observaciones: ''
    },
    {
      menuId: menu3.id,
      usuarioId: usuario2.id,
      fecha: '2026-06-19',
      cantidad: 1,
      turnoEntrega: 'cena',
      direccion: 'Campus - Entrada',
      total: 1 * menu3.precio,
      estado: 'pendiente',
      observaciones: ''
    },
    {
      menuId: menu4.id,
      usuarioId: usuario1.id,
      fecha: '2026-06-19',
      cantidad: 2,
      turnoEntrega: 'almuerzo',
      direccion: 'Campus - Buffet',
      total: 2 * menu4.precio,
      estado: 'entregado',
      observaciones: 'Cubiertos descartables'
    },
    {
      menuId: menu4.id,
      usuarioId: usuario2.id,
      fecha: '2026-06-19',
      cantidad: 2,
      turnoEntrega: 'almuerzo',
      direccion: 'Campus - Buffet',
      total: 2 * menu4.precio,
      estado: 'cancelado',
      observaciones: ''
    },
    {
      menuId: menu5.id,
      usuarioId: usuario1.id,
      fecha: '2026-06-20',
      cantidad: 1,
      turnoEntrega: 'almuerzo',
      direccion: 'Campus - Buffet',
      total: 1 * menu5.precio,
      estado: 'pendiente',
      observaciones: 'Porción de muslo'
    },
    {
      menuId: menu5.id,
      usuarioId: usuario2.id,
      fecha: '2026-06-20',
      cantidad: 3,
      turnoEntrega: 'cena',
      direccion: 'Av. Colón 450',
      total: 3 * menu5.precio,
      estado: 'confirmado',
      observaciones: ''
    },
    {
      menuId: menu5.id,
      usuarioId: usuario1.id,
      fecha: '2026-06-20',
      cantidad: 1,
      turnoEntrega: 'cena',
      direccion: 'Av. Colón 450',
      total: 1 * menu5.precio,
      estado: 'cancelado',
      observaciones: 'Cancelado por el usuario'
    }
  ];

  const pedidos = await Pedido.bulkCreate(pedidosSemilla);
  console.log(`✔ ${pedidos.length} pedidos creados con éxito.`);

  console.log('⏳ Creando historial de auditoría inicial para los pedidos semilla...');
  const historialesSemilla = pedidos.map(p => ({
    pedidoId: p.id,
    usuarioId: p.usuarioId, // Quien realizó el pedido original
    accion: 'creacion',
    fechaHora: new Date(),
    valorNuevo: JSON.stringify(p.toJSON())
  }));

  await HistorialPedido.bulkCreate(historialesSemilla);
  console.log('✔ Historial de auditoría inicial poblado con éxito.');
}
