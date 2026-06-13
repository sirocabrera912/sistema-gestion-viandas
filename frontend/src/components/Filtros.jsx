// src/components/Filtros.jsx
import React from 'react';
import { useForm } from 'react-hook-form';

export default function Filtros({ onFiltrar }) {
  const { register, handleSubmit, reset } = useForm({
    defaultValues: { fecha: '', estado: '', menuId: '', tipo: '' }
  });

  const onSubmit = (datos) => {
    // Eliminamos los campos vacíos antes de enviar los filtros al componente padre
    const filtrosLimpios = Object.fromEntries(
      Object.entries(datos).filter(([_, v]) => v !== '')
    );
    onFiltrar(filtrosLimpios);
  };

  const handleLimpiar = () => {
    reset();
    onFiltrar({}); // Al limpiar, le pedimos al padre que traiga todos los registros sin filtros
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', gap: 15, flexWrap: 'wrap', alignItems: 'flex-end', padding: 15, backgroundColor: '#f5f6fa', borderRadius: 8, marginBottom: 20 }}>
      <div>
        <label style={{ display: 'block', fontSize: '0.85em', marginBottom: 5 }}>Filtrar por Fecha:</label>
        <input type="date" {...register('fecha')} style={{ padding: 6 }} />
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.85em', marginBottom: 5 }}>Estado:</label>
        <select {...register('estado')} style={{ padding: 6 }}>
          <option value="">Todos</option>
          <option value="pendiente">Pendiente</option>
          <option value="confirmado">Confirmado</option>
          <option value="cancelado">Cancelado</option>
          <option value="entregado">Entregado</option>
        </select>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.85em', marginBottom: 5 }}>ID de Menú:</label>
        <input type="number" placeholder="Ej: 1" {...register('menuId')} style={{ padding: 5, width: 80 }} />
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.85em', marginBottom: 5 }}>Tipo de Menú:</label>
        <select {...register('tipo')} style={{ padding: 6 }}>
          <option value="">Todos</option>
          <option value="clasico">Clásico</option>
          <option value="vegetariano">Vegetariano</option>
          <option value="vegano">Vegano</option>
          <option value="sin_tacc">Sin TACC</option>
        </select>
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button type="submit" style={{ padding: '7px 15px', backgroundColor: '#2ecc71', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
          Filtrar
        </button>
        <button type="button" onClick={handleLimpiar} style={{ padding: '7px 15px', backgroundColor: '#95a5a6', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
          Limpiar
        </button>
      </div>
    </form>
  );
}