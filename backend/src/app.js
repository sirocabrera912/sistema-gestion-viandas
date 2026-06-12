import 'express-async-errors'; 
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

// Importamos la conexión de base de datos y cargamos las relaciones de los modelos
import sequelize from './config/database.js';
import './models/associations.js';

// Importación de Enrutadores
import authRouter from './routes/auth.routes.js';
import menusRouter from './routes/menus.routes.js';
import pedidosRouter from './routes/pedidos.routes.js';

// Importación del Middleware de Errores Global
import erroresMiddleware from './middlewares/errores.middleware.js';

dotenv.config();

const app = express();

// Hardening de Cabeceras HTTP (Helmet)
// Oculta información sensible del servidor y previene Clickjacking/XSS
app.use(helmet());

// Control de Acceso de Origen Cruzado (CORS)
// Permite solicitudes únicamente del origen del frontend (Vite corre en puerto 5173 por defecto)
app.use(cors({
  origin: 'http://localhost:5173', 
  credentials: true // Permite que el navegador envíe y reciba las cookies de sesión (Refresh Token)
}));

// Limitador de peticiones (Rate Limiter)
// Previene ataques de fuerza bruta limitando peticiones consecutivas
const limitadorGeneral = rateLimit({
  windowMs: 15 * 60 * 1000, // Ventana de 15 minutos
  max: 100, // Límite de 100 peticiones por IP en esa ventana
  message: { error: 'Demasiadas solicitudes desde esta IP, intente de nuevo en 15 minutos.' }
});
app.use('/api', limitadorGeneral);

// Analizadores de Cuerpo y Cookies (Parsers)
app.use(express.json());
app.use(cookieParser());

// Montaje de las Rutas de la API bajo el prefijo '/api'
app.use('/api/auth', authRouter);
app.use('/api/menus', menusRouter);
app.use('/api/pedidos', pedidosRouter);

// Endpoint básico de prueba de vida (Heartbeat/Health Check)
app.get('/api/ping', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date() });
});

// Montaje del Manejador de Errores Global (debe ir siempre después de todas las rutas)
app.use(erroresMiddleware);

// Levantar el servidor
const PORT = process.env.PORT || 3000;
sequelize.authenticate()
  .then(() => {
    console.log('✔ Conectado a SQLite correctamente.');
    app.listen(PORT, () => {
      console.log(`🚀 Servidor backend escuchando en http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Error al iniciar la base de datos:', err);
  });

export default app; // Exportamos la app para facilitar las pruebas con Supertest