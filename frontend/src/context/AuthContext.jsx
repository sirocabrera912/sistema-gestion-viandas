// src/context/AuthContext.jsx
import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loginUser = (accessToken, userData) => {
    localStorage.setItem('accessToken', accessToken);
    setUser(userData);
  };

  const logoutUser = () => {
    localStorage.removeItem('accessToken');
    setUser(null);
  };

  // Verificación de sesión al inicializar o recargar la pestaña
  useEffect(() => {
    const verificarSesion = async () => {
      try {
        // Intenta obtener un nuevo token de acceso usando el Refresh Token de la cookie
        const res = await axios.post('http://localhost:3000/api/auth/refresh', {}, { withCredentials: true });
        const { accessToken } = res.data;
        localStorage.setItem('accessToken', accessToken);
        
        // Decodificamos el JWT para recuperar los claims del usuario
        const claims = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(accessToken.split('.')[1]), c => c.charCodeAt(0))));
        setUser({ id: claims.id, nombre: claims.nombre, rol: claims.rol });
      } catch (err) {
        logoutUser();
      } finally {
        setLoading(false);
      }
    };
    verificarSesion();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loginUser, logoutUser, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}