// src/components/Header.jsx
import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { authService } from '../services/authService.js';

export default function Header() {
  const { user, logoutUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authService.logout(); // Destruye la cookie en el backend
      logoutUser(); // Limpia el estado global de React
      navigate('/login');
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  return (
    <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px', backgroundColor: '#2c3e50', color: 'white', marginBottom: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <h3 style={{ margin: 0 }}>🍱 Gestor de Viandas</h3>
        <nav style={{ display: 'flex', gap: 15 }}>
          <Link to="/pedidos" style={{ color: 'white', textDecoration: 'none' }}>Mis Pedidos</Link>
          {/* El enlace de administración solo es visible para administradores */}
          {user?.rol === 'admin' && (
            <Link to="/resumen" style={{ color: '#f1c40f', textDecoration: 'none', fontWeight: 'bold' }}>Panel Resumen</Link>
          )}
        </nav>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
        <span style={{ fontSize: '0.9em', color: '#bdc3c7' }}>
          Hola, <strong>{user?.nombre}</strong> ({user?.rol})
        </span>
        <button 
          onClick={handleLogout} 
          style={{ padding: '5px 10px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
        >
          Salir
        </button>
      </div>
    </header>
  );
}