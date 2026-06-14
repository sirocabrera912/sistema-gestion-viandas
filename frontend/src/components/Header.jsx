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

  // Función auxiliar para extraer las iniciales del nombre del usuario
  const obtenerIniciales = (nombreCompleto) => {
    if (!nombreCompleto) return '?';
    const partes = nombreCompleto.trim().split(' ');
    if (partes.length > 1) {
      return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
    }
    return nombreCompleto[0].toUpperCase();
  };

  return (
    <header style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      padding: '12px 24px', 
      backgroundColor: '#1a252f', // Azul medianoche oscuro para mayor profesionalismo
      color: 'white', 
      marginBottom: 20,
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)' // Sutil sombra de elevación
    }}>
      {/* Sección Izquierda: Logotipo y Navegación */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
        <h3 style={{ margin: 0, fontSize: '1.25em', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>🍱</span> Gestor de Viandas
        </h3>
        <nav style={{ display: 'flex', gap: 20 }}>
          <Link to="/pedidos" style={{ color: '#ecf0f1', textDecoration: 'none', fontSize: '0.95em', fontWeight: '500' }}>
            Mis Pedidos
          </Link>
          {user?.rol === 'admin' && (
            <Link to="/resumen" style={{ color: '#f1c40f', textDecoration: 'none', fontSize: '0.95em', fontWeight: 'bold' }}>
              Panel Resumen
            </Link>
          )}
        </nav>
      </div>

      {/* Sección Derecha: Perfil de Usuario y Botón de Salir */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        
        {/* Tarjeta de Perfil Profesional */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Avatar Circular con Iniciales */}
          <div style={{ 
            width: 36, 
            height: 36, 
            borderRadius: '50%', 
            backgroundColor: user?.rol === 'admin' ? '#f1c40f' : '#3498db', 
            color: user?.rol === 'admin' ? '#2c3e50' : 'white',
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            fontWeight: 'bold',
            fontSize: '0.9em',
            boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
          }}>
            {obtenerIniciales(user?.nombre)}
          </div>

          {/* Información del Usuario (Nombre y Rol formateado) */}
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.2' }}>
            <span style={{ fontSize: '0.9em', fontWeight: 'bold', color: '#f8f9fa' }}>
              {user?.nombre}
            </span>
            <span style={{ 
              fontSize: '0.72em', 
              fontWeight: 'bold', 
              textTransform: 'uppercase', 
              color: user?.rol === 'admin' ? '#f1c40f' : '#3498db',
              letterSpacing: '0.5px',
              marginTop: 2
            }}>
              {user?.rol === 'admin' ? 'Administrador' : 'Cliente'}
            </span>
          </div>
        </div>

        {/* Separador Visual */}
        <div style={{ width: '1px', height: 24, backgroundColor: '#34495e' }}></div>

        {/* Botón de Cierre de Sesión */}
        <button 
          onClick={handleLogout} 
          style={{ 
            padding: '6px 12px', 
            backgroundColor: 'transparent', 
            color: '#e74c3c', 
            border: '1px solid #e74c3c', 
            borderRadius: 4, 
            cursor: 'pointer',
            fontSize: '0.85em',
            fontWeight: 'bold',
            transition: 'all 0.2s ease'
          }}
          onMouseOver={(e) => { e.target.style.backgroundColor = '#e74c3c'; e.target.style.color = 'white'; }}
          onMouseOut={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = '#e74c3c'; }}
        >
          Salir
        </button>
      </div>
    </header>
  );
}