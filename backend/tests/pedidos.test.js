// tests/pedidos.test.js
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import sequelize from '../src/config/database.js';

// Importamos tus propios seeders para poblar la base en memoria antes de cada test
import { inicializarUsuarios } from '../src/scripts/seeders/usuarioSeeder.js';
import { inicializarMenus } from '../src/scripts/seeders/menuSeeder.js';
import { inicializarPedidos } from '../src/scripts/seeders/pedidoSeeder.js';

const JWT_SECRET = process.env.JWT_SECRET || 'c1a3v3_s3cr3t_d3s_acc3ss_t0k3n_2026';

let usuariosSemilla = [];
let menusSemilla = [];
let tokenUsuario = '';
let tokenAdmin = '';

// Reconstruir la base de datos en memoria antes de CADA test individual
beforeEach(async () => {
  // Sincroniza y limpia todas las tablas de la base en memoria
  await sequelize.sync({ force: true });
  
  // Ejecutamos tus seeders secuencialmente
  usuariosSemilla = await inicializarUsuarios();
  menusSemilla = await inicializarMenus();
  await inicializarPedidos(usuariosSemilla, menusSemilla);

  // Generamos tokens válidos basados en los usuarios creados por tus seeders
  const usuarioComun = usuariosSemilla.find(u => u.rol === 'usuario');
  const usuarioAdmin = usuariosSemilla.find(u => u.rol === 'admin');

  tokenUsuario = jwt.sign(
    { id: usuarioComun.id, email: usuarioComun.email, rol: usuarioComun.rol, nombre: usuarioComun.nombre },
    JWT_SECRET,
    { expiresIn: '15m' }
  );

  tokenAdmin = jwt.sign(
    { id: usuarioAdmin.id, email: usuarioAdmin.email, rol: usuarioAdmin.rol, nombre: usuarioAdmin.nombre },
    JWT_SECRET,
    { expiresIn: '15m' }
  );
});

// Cerrar la conexión al finalizar todas las pruebas del archivo
afterAll(async () => {
  await sequelize.close();
});

describe('Suite de Pruebas - Gestión de Viandas API', () => {

  // ==========================================
  // 1. Pruebas de Autenticación y Autorización
  // ==========================================
  
  test('1. Login correcto de usuario semilla', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'luis@dds.com', password: 'user123' });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('accessToken');
    expect(res.body).toHaveProperty('usuario');
    expect(res.body.usuario.rol).toBe('usuario');
  });

  test('2. Login incorrecto por contraseña inválida', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'luis@dds.com', password: 'password_incorrecto' });

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('error', 'Credenciales inválidas');
  });

  test('3. Bloqueo de acceso sin JWT a una ruta protegida (401)', async () => {
    const res = await request(app).get('/api/pedidos');
    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('error', 'Acceso denegado: Token no proporcionado');
  });

  test('4. Bloqueo de acceso con JWT común a recurso administrativo (403)', async () => {
    const res = await request(app)
      .get('/api/pedidos/resumen')
      .set('Authorization', `Bearer ${tokenUsuario}`);

    expect(res.statusCode).toBe(403);
    expect(res.body).toHaveProperty('error', 'Acceso denegado: Permisos insuficientes para esta operación');
  });

  // ==========================================
  // 2. Pruebas de Lectura y Filtrado
  // ==========================================

  test('5. Listado de pedidos propios (sin filtros)', async () => {
    const res = await request(app)
      .get('/api/pedidos')
      .set('Authorization', `Bearer ${tokenUsuario}`);

    expect(res.statusCode).toBe(200);
    // CORRECCIÓN: Cambiado de 'data' a 'rows' para coincidir con tu controlador
    expect(res.body).toHaveProperty('rows'); 
    expect(Array.isArray(res.body.rows)).toBe(true);
  });

  test('6. Listado de pedidos filtrando por estado', async () => {
    const res = await request(app)
      .get('/api/pedidos?estado=confirmado')
      .set('Authorization', `Bearer ${tokenUsuario}`);

    expect(res.statusCode).toBe(200);
    // CORRECCIÓN: Cambiado de 'data' a 'rows' para coincidir con tu controlador
    expect(res.body).toHaveProperty('rows');
    res.body.rows.forEach(pedido => {
      expect(pedido.estado).toBe('confirmado');
    });
  });

  test('7. Consulta de detalle de pedido existente', async () => {
    const res = await request(app)
      .get('/api/pedidos/1')
      .set('Authorization', `Bearer ${tokenUsuario}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('id', 1);
  });

  test('8. Consulta de detalle de pedido inexistente (404)', async () => {
    const res = await request(app)
      .get('/api/pedidos/999')
      .set('Authorization', `Bearer ${tokenUsuario}`);

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('error', 'El pedido solicitado no existe.');
  });

  // ==========================================
  // 3. Pruebas de Reglas de Negocio (Cupos y Validaciones)
  // ==========================================

  test('9. Creación válida de un pedido (Total e Historial correctos)', async () => {
    const menuIdValido = menusSemilla[0].id; // Milanesa (precio: 4500)
    const res = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${tokenUsuario}`)
      .send({
        menuId: menuIdValido,
        fecha: '2026-06-18',
        cantidad: 3,
        turnoEntrega: 'almuerzo',
        puntoRetiro: 'Campus - Buffet'
      });

    expect(res.statusCode).toBe(201);
    expect(Number(res.body.total)).toBe(13500); // 2 * 4500
    expect(res.body.estado).toBe('pendiente');
  });

  test('10. Creación inválida por cantidad de viandas inválida (<= 0)', async () => {
    const menuIdValido = menusSemilla[0].id;
    const res = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${tokenUsuario}`)
      .send({
        menuId: menuIdValido,
        fecha: '2026-06-18',
        cantidad: -1, // Cantidad inválida
        turnoEntrega: 'almuerzo',
        puntoRetiro: 'Campus - Buffet'
      });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error', 'La cantidad de viandas debe ser un número entero mayor a cero.');
  });

  test('11. Creación inválida por cupo diario insuficiente', async () => {
    const menuIdLimitado = menusSemilla[3].id; // Penne Rigate (precio: 4800, cupo: 30)
    
    // Intentamos pedir 35 viandas (superando las 30 de cupo diario)
    const res = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${tokenUsuario}`)
      .send({
        menuId: menuIdLimitado,
        fecha: '2026-06-19',
        cantidad: 35, 
        turnoEntrega: 'almuerzo',
        puntoRetiro: 'Campus - Buffet'
      });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error', 'No hay cupo disponible para el menú seleccionado.');
  });

  test('12. Edición inválida que intenta superar el cupo disponible', async () => {
    // Intentamos editar el pedido 1 (que tiene cantidad: 2) para subirlo a 90 unidades (superando el cupo del menú 1)
    const res = await request(app)
      .put('/api/pedidos/1')
      .set('Authorization', `Bearer ${tokenUsuario}`)
      .send({ cantidad: 90 });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error', 'No hay cupo disponible para el menú seleccionado.');
  });

  test('13. Bloqueo de modificación sobre un pedido ya entregado', async () => {
    // El pedido con ID 3 se encuentra en estado 'entregado' según nuestro seeder de pedidos
    const res = await request(app)
      .put('/api/pedidos/3')
      .set('Authorization', `Bearer ${tokenUsuario}`)
      .send({ cantidad: 1 });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error', 'La transición de estado solicitada no está permitida.');
  });
});