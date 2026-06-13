// src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';

// Componente de Control de Acceso
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Importación de Pantallas (Páginas)
import Login from './pages/Login.jsx';
import Registro from './pages/Registro.jsx';
import ListadoPedidos from './pages/ListadoPedidos.jsx';
import DetallePedido from './pages/DetallePedido.jsx';
import AltaEdicionPedido from './pages/AltaEdicionPedido.jsx';
import ResumenAdmin from './pages/ResumenAdmin.jsx';
import PaginaNoEncontrada from './pages/PaginaNoEncontrada.jsx';

localStorage.removeItem('accessToken');

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* 1. RUTAS PÚBLICAS */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Registro />} />

          {/* Redirección automática de la raíz al listado de pedidos */}
          <Route path="/" element={<Navigate to="/pedidos" replace />} />

          {/* 2. RUTAS PRIVADAS (ACCESO COMÚN: usuario y admin) */}
          <Route 
            path="/pedidos" 
            element={
              <ProtectedRoute rolesPermitidos={['usuario', 'admin']}>
                <ListadoPedidos />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/pedidos/:id" 
            element={
              <ProtectedRoute rolesPermitidos={['usuario', 'admin']}>
                <DetallePedido />
              </ProtectedRoute>
            } 
          />

          {/* 3. RUTAS PRIVADAS (ACCESO EXCLUSIVO: usuario común) */}
          <Route 
            path="/pedidos/nuevo" 
            element={
              <ProtectedRoute rolesPermitidos={['usuario']}>
                <AltaEdicionPedido />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/pedidos/editar/:id" 
            element={
              <ProtectedRoute rolesPermitidos={['usuario']}>
                <AltaEdicionPedido />
              </ProtectedRoute>
            } 
          />

          {/* 4. RUTAS PRIVADAS (ACCESO EXCLUSIVO: administrador) */}
          <Route 
            path="/resumen" 
            element={
              <ProtectedRoute rolesPermitidos={['admin']}>
                <ResumenAdmin />
              </ProtectedRoute>
            } 
          />

          {/* 5. MANEJO DE ERROR 404 */}
          <Route path="*" element={<PaginaNoEncontrada />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}