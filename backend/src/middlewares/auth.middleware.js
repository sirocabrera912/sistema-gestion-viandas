import jwt from 'jsonwebtoken';

//Middleware de Autenticación: Verifica la validez del Access Token (JWT) enviado.
//El token debe estar presente en el encabezado de la petición como 'Authorization: Bearer <token>'.
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  // Obtenemos el token cortando el prefijo 'Bearer'
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Acceso denegado: Token no proporcionado' });
  }

  const secreto = process.env.JWT_SECRET || 'c1a3v3_s3cr3t_d3s_acc3ss_t0k3n_2026';

  jwt.verify(token, secreto, (err, decodedUser) => {
    if (err) {
      return res.status(403).json({ error: 'Acceso denegado: Token inválido o expirado' });
    }
    // Adjuntamos los datos decodificados al objeto Request para que los controladores puedan usarlos
    req.user = decodedUser;
    console.log(`Usuario autenticado: ${req.user.nombre} (ID: ${req.user.id}, Rol: ${req.user.rol})`); 
    next();
  });
};

//Middleware de Autorización por Roles: Restringe el acceso al endpoint según el rol del usuario.
export const authorizeRole = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Acceso denegado: Usuario no autenticado' });
    }

    const tieneRolPermitido = rolesPermitidos.includes(req.user.rol);
    if (!tieneRolPermitido) {
      return res.status(403).json({ error: 'Acceso denegado: Permisos insuficientes para esta operación' });
    }

    next();
  };
};