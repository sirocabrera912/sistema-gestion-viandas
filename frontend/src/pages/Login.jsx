// src/pages/Login.jsx
import React, { useContext, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { authService } from '../services/authService.js';

export default function Login() {
  const { loginUser } = useContext(AuthContext);
  const [errorServidor, setErrorServidor] = useState('');
  
  const navigate = useNavigate();
  const location = useLocation();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  // Redirecciona al usuario al componente al que quería acceder originalmente, o por defecto a /pedidos
  const destinoOriginal = location.state?.from?.pathname || '/pedidos';

  const onSubmitLogin = async (datos) => {
    setErrorServidor('');
    try {
      const respuesta = await authService.login(datos.email, datos.password);
      // Guardamos la sesión en el estado global (Context) y el token en localStorage
      loginUser(respuesta.accessToken, respuesta.usuario);
      // Redireccionamos de forma segura
      navigate(destinoOriginal, { replace: true });
    } catch (error) {
      // Capturamos el error estructurado proveniente de nuestro erroresMiddleware del backend
      setErrorServidor(error.response?.data?.error || 'No se pudo conectar con el servidor.');
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '50px auto', padding: 20, border: '1px solid #ccc', borderRadius: 8 }}>
      <h2 style={{ textAlign: 'center' }}>Iniciar Sesión</h2>
      
      {errorServidor && (
        <div style={{ padding: 10, marginBottom: 15, backgroundColor: '#fcdede', color: '#c0392b', borderRadius: 4 }}>
          {errorServidor}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmitLogin)}>
        <div style={{ marginBottom: 15 }}>
          <label htmlFor="email" style={{ display: 'block', marginBottom: 5 }}>Correo Electrónico:</label>
          <input
            id="email"
            type="text"
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
            {...register('email', { 
              required: 'El correo electrónico es obligatorio.',
              pattern: {
                value: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z]{2,4}$/i,
                message: 'Ingrese una dirección de correo electrónico válida.'
              }
            })}
          />
          {errors.email && <p style={{ color: '#e74c3c', margin: '5px 0 0' }}>{errors.email.message}</p>}
        </div>

        <div style={{ marginBottom: 20 }}>
          <label htmlFor="password" style={{ display: 'block', marginBottom: 5 }}>Contraseña:</label>
          <input
            id="password"
            type="password"
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
            {...register('password', { 
              required: 'La contraseña es obligatoria.' 
            })}
          />
          {errors.password && <p style={{ color: '#e74c3c', margin: '5px 0 0' }}>{errors.password.message}</p>}
        </div>

        <button 
          type="submit" 
          disabled={isSubmitting} 
          style={{ width: '100%', padding: '10px', backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
        >
          {isSubmitting ? 'Verificando...' : 'Ingresar'}
        </button>
      </form>

      <p style={{ marginTop: 15, textAlign: 'center' }}>
        ¿No tienes una cuenta? <Link to="/register">Regístrate aquí</Link>
      </p>
    </div>
  );
}