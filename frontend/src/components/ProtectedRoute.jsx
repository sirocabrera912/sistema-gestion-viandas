// src/components/ProtectedRoute.jsx
import React, { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children, rolesPermitidos }) {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  if (loading) return <div>Cargando sesión...</div>;

  // 1. Si no hay sesión, redirige al Login guardando la URL a la que quería entrar
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. Si no tiene rol suficiente para ver la vista, lo redirige al listado
  if (rolesPermitidos && !rolesPermitidos.includes(user.rol)) {
    return <Navigate to="/pedidos" replace />;
  }

  return children;
}