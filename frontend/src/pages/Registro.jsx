// src/pages/Registro.jsx
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/authService.js';

export default function Registro() {
  const [errorServidor, setErrorServidor] = useState('');
  const [registroExitoso, setRegistroExitoso] = useState(false);
  
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmitRegistro = async (datos) => {
    setErrorServidor('');
    try {
      // El rol 'usuario' se envía de forma predeterminada tal como lo exige el dominio
      await authService.register({
        nombre: datos.nombre,
        email: datos.email,
        password: datos.password,
        rol: 'usuario' 
      });
      
      setRegistroExitoso(true);
      // Redireccionamos al login tras 2 segundos para que puedan iniciar sesión
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (error) {
      setErrorServidor(error.response?.data?.error || 'No se pudo completar el registro.');
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '50px auto', padding: 20, border: '1px solid #ccc', borderRadius: 8 }}>
      <h2 style={{ textAlign: 'center' }}>Crear Cuenta</h2>

      {registroExitoso && (
        <div style={{ padding: 10, marginBottom: 15, backgroundColor: '#d4edda', color: '#155724', borderRadius: 4 }}>
          ¡Cuenta creada correctamente! Redireccionando al login...
        </div>
      )}

      {errorServidor && (
        <div style={{ padding: 10, marginBottom: 15, backgroundColor: '#fcdede', color: '#c0392b', borderRadius: 4 }}>
          {errorServidor}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmitRegistro)}>
        <div style={{ marginBottom: 15 }}>
          <label htmlFor="nombre" style={{ display: 'block', marginBottom: 5 }}>Nombre Completo:</label>
          <input
            id="nombre"
            type="text"
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
            {...register('nombre', { 
              required: 'El nombre es obligatorio.' 
            })}
          />
          {errors.nombre && <p style={{ color: '#e74c3c', margin: '5px 0 0' }}>{errors.nombre.message}</p>}
        </div>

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
          <label htmlFor="password" style={{ display: 'block', marginBottom: 5 }}>Contraseña (Mínimo 6 caracteres):</label>
          <input
            id="password"
            type="password"
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
            {...register('password', { 
              required: 'La contraseña es obligatoria.',
              minLength: {
                value: 6,
                message: 'La contraseña debe tener al menos 6 caracteres.'
              }
            })}
          />
          {errors.password && <p style={{ color: '#e74c3c', margin: '5px 0 0' }}>{errors.password.message}</p>}
        </div>

        <button 
          type="submit" 
          disabled={isSubmitting || registroExitoso} 
          style={{ width: '100%', padding: '10px', backgroundColor: '#2ecc71', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
        >
          {isSubmitting ? 'Registrando...' : 'Registrarse'}
        </button>
      </form>

      <p style={{ marginTop: 15, textAlign: 'center' }}>
        ¿Ya tienes una cuenta? <Link to="/login">Inicia sesión aquí</Link>
      </p>
    </div>
  );
}