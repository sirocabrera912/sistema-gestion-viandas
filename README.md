# Sistema Full-Stack de Gestión de Viandas con Cupos Diarios

**Asignatura:** Desarrollo de Software (DDS 2026)  
**Instancia:** TP previo - Parcial 2  
**Curso:** 3K2  
**Grupo:** 25  

## Descripción General
Este proyecto consiste en un sistema integral (Full-Stack) diseñado para la gestión eficiente de pedidos de viandas. El sistema permite a los usuarios visualizar los menús disponibles para una fecha determinada, realizar pedidos y gestionarlos. A su vez, impone reglas de negocio estrictas, como el control de cupos diarios disponibles por menú, garantizando que no se sobrepase la capacidad de producción. Además, los usuarios con rol de administrador pueden gestionar y auditar todo el flujo lógico de pedidos de viandas, asegurando un control total sobre las operaciones.

## Estructura del Proyecto

El repositorio está dividido en dos aplicaciones principales: `backend` y `frontend`.

```text
parcial_2_grupo_25/
├── backend/                  # API RESTful en Node.js + Express
│   ├── src/
│   │   ├── app.js            # Configuración principal de la aplicación
│   │   ├── config/           # Configuración de base de datos
│   │   ├── controllers/      # Controladores (Auth, Menús, Pedidos)
│   │   ├── middlewares/      # Middlewares de seguridad y manejo de errores
│   │   ├── models/           # Modelos de Sequelize (Usuario, Menú, Pedido, Historial)
│   │   ├── repositorios/     # Capa de acceso a datos (Patrón Repository)
│   │   ├── routes/           # Definición de endpoints
│   │   ├── scripts/          # Scripts de inicialización y seeders
│   │   └── services/         # Lógica de negocio (Patrón Service)
│   └── tests/                # Pruebas automatizadas de integración (Jest + Supertest)
└── frontend/                 # Aplicación SPA en React + Vite
    ├── src/
    │   ├── assets/           # Recursos estáticos (imágenes, iconos)
    │   ├── components/       # Componentes reutilizables (Filtros, Header, Tabla)
    │   ├── context/          # Contexto global (AuthContext)
    │   ├── pages/            # Vistas principales (Login, Registro, Listado, etc.)
    │   └── services/         # Servicios de comunicación HTTP (Axios)
    ├── vite.config.js        # Configuración de Vite
    └── package.json          # Dependencias del frontend
```

## Requisitos Previos e Instalación Desacoplada

Para ejecutar este proyecto, es necesario tener instalado:
- **Node.js** (versión 18 o superior)
- **NPM** (Node Package Manager)

El proyecto está diseñado de forma desacoplada, por lo que las dependencias deben instalarse de forma independiente en cada carpeta.

### Instalación del Backend
```bash
cd backend
npm install
```

### Instalación del Frontend
```bash
cd frontend
npm install
```

### Configuración de Variables de Entorno
En la carpeta `backend`, es obligatorio crear un archivo llamado `.env` en la raíz de dicho directorio con las siguientes claves de configuración (copiar y pegar en el .env):

```env
PORT=3000
NODE_ENV=development

# Claves de firma criptográfica para JWT
JWT_SECRET=s0y_un_s3cr3t0_d3l_jwt_2026
JWT_REFRESH_SECRET=no_le_digas_a_nadie_3l_s3cr3t0_d3l_r3fr3sh_t0k3n_2026

# Tiempos de expiración de tokens
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

## Inicialización y Sincronización de Base de Datos

El backend utiliza SQLite como motor de base de datos. Para inicializar la base de datos física, crear las tablas y poblarla con datos iniciales, ejecute el siguiente comando dentro de la carpeta `backend`:

```bash
npm run init-db
```

**¿Qué hace este comando?**
Limpia y recrea de forma segura las 4 tablas principales del sistema (`usuarios`, `menus`, `pedidos` e `historial_pedidos`). Aplica todas las asociaciones correspondientes definidas en los modelos y ejecuta los seeders para cargar los datos semilla necesarios para la evaluación.

## Credenciales Semilla de Prueba

Tras ejecutar la inicialización de la base de datos, el sistema contará con las siguientes cuentas preconfiguradas para probar los distintos roles:

| Rol | Correo Electrónico | Contraseña |
| :--- | :--- | :--- |
| **Administrador General** | `admin@dds.com` | `admin123` |
| **Usuario Común (Luis)** | `luis@dds.com` | `user123` |
| **Usuario Común (María)** | `maria@dds.com` | `user123` |

## Explicación de las Reglas y Algoritmos de Negocio

El sistema implementa varias lógicas críticas para su correcto funcionamiento:

### Cálculo de Cupos Diarios
Para evitar que se soliciten más viandas de las que la cocina puede producir, el sistema valida la disponibilidad antes de confirmar un pedido.
La fórmula matemática empleada es:
`Cupo Disponible = cupoDiario - Suma(pedidos pendientes y confirmados)`

**Importante:** Durante la edición de un pedido existente, el algoritmo excluye deliberadamente el ID del pedido actual al sumar las cantidades. Esto evita el "error de autoconsumo", garantizando que los cupos previamente reservados por el mismo pedido no se cuenten como ocupados por terceros al intentar modificarlo.

### Estrategia de Doble Token (Seguridad)
La autenticación se gestiona mediante una arquitectura de seguridad robusta de Doble Token:
- **Access Token:** Tiene una vida útil corta (ej. 15 minutos) y se almacena exclusivamente en la memoria del cliente (estado de React). Es enviado en el header `Authorization` (Bearer).
- **Refresh Token:** Tiene una duración extendida (ej. 7 días) y se emite como una cookie segura `HttpOnly`, protegiéndolo de ataques XSS.

**Refresco Transparente:** Los interceptores de Axios en el frontend están configurados para detectar cuando un Access Token ha expirado (error 401). Automáticamente y de forma silenciosa, solicitan un nuevo Access Token al endpoint `/refresh` utilizando la cookie segura, evitando que el usuario pierda su sesión (por ejemplo, al presionar F5).

### Auditoría e Historial
Para propósitos de trazabilidad, cada vez que el estado de un pedido cambia (alta, modificación, cancelación), el sistema registra este evento en la tabla `historial_pedidos`. El cambio se guarda como un objeto JSON serializado, documentando exhaustivamente tanto el valor anterior como el nuevo estado del pedido.

## Comandos de Ejecución y Pruebas

Para levantar el sistema de forma local y ejecutar los tests, utilice los siguientes comandos desde sus respectivos directorios:

### Backend (Servidor API)
```bash
cd backend
npm run dev
```
*La API estará disponible en `http://localhost:3000`.*

### Frontend (Cliente SPA)
```bash
cd frontend
npm run dev
```
*La aplicación web estará disponible en `http://localhost:5173`.*

### Pruebas Automatizadas (Testing)
El proyecto incluye una suite de 13 pruebas automatizadas de integración construidas con Jest y Supertest. Para ejecutarlas:
```bash
cd backend
npm run test
```
*Las pruebas se ejecutan sobre una base de datos SQLite en memoria, garantizando un entorno aislado para cada ejecución.*

## Limitaciones Conocidas

- **Arquitectura de Testing e Inicialización:** Por diseño de la cátedra para facilitar el testing y la inicialización rápida del proyecto, los seeders se ejecutan en lote mediante el método `bulkCreate` de Sequelize.
- **Aislamiento en Pruebas:** Al ejecutar las pruebas de Jest (`npm run test`), la base de datos se recrea completamente en memoria (SQLite in-memory) en cada ejecución. Esto asegura el aislamiento de las pruebas, pero implica que los datos de prueba no persisten una vez finalizada la ejecución de la suite.

---

## Observaciones Adicionales:
- Utilizamos estilos en linea para el decorado de los componentes porque la aplicación es pequeña y no hay una gran cantidad de componentes como para reutilizar estilos. Por mas que no sea la mejor practica preferimos mantenerlo simple