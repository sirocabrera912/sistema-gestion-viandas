// src/pages/AltaEdicionPedido.jsx
import React, { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate, useParams, Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import { menuService } from '../services/menuService.js';
import { pedidoService } from '../services/pedidoService.js';

export default function AltaEdicionPedido() {
  const { id } = useParams(); // Extrae el ID si estamos en modo Edición
  const navigate = useNavigate();
  
  const [menus, setMenus] = useState([]);
  const [errorServidor, setErrorServidor] = useState('');
  const [cargando, setCargando] = useState(true);

  const { register, handleSubmit, setValue, control, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      menuId: '',
      fecha: '',
      cantidad: 1,
      turnoEntrega: 'almuerzo',
      puntoRetiro: '',
      observaciones: ''
    }
  });

  // Observamos el ID del menú seleccionado y la cantidad en tiempo real para calcular el precio estimado
  const menuIdSeleccionado = useWatch({ control, name: 'menuId' });
  const cantidadSeleccionada = useWatch({ control, name: 'cantidad' }) || 0;

  useEffect(() => {
    const inicializarPantalla = async () => {
      try {
        // 1. Cargamos el listado de menús de la base de datos
        const listaMenus = await menuService.obtenerTodos();
        setMenus(listaMenus);

        // 2. Si hay un ID en la URL, estamos en modo EDICIÓN: recuperamos los datos del pedido original
        if (id) {
          const pedidoOriginal = await pedidoService.obtenerPorId(id);
          
          setValue('menuId', pedidoOriginal.menuId);
          setValue('fecha', pedidoOriginal.fecha);
          setValue('cantidad', pedidoOriginal.cantidad);
          setValue('turnoEntrega', pedidoOriginal.turnoEntrega);
          // Mapeamos el campo 'direccion' de tu base de datos a 'puntoRetiro' del formulario
          setValue('puntoRetiro', pedidoOriginal.direccion); 
          setValue('observaciones', pedidoOriginal.observaciones || '');
        }
      } catch (error) {
        setErrorServidor('Error al cargar la información inicial de la pantalla.');
      } finally {
        setCargando(false);
      }
    };

    inicializarPantalla();
  }, [id, setValue]);

  // Obtener la información del menú seleccionado en tiempo real para la visualización del total
  const menuSeleccionadoInfo = menus.find(m => Number(m.id) === Number(menuIdSeleccionado));

  const onSubmit = async (datos) => {
    setErrorServidor('');
    try {
      const payload = {
        menuId: Number(datos.menuId),
        fecha: datos.fecha,
        cantidad: Number(datos.cantidad),
        turnoEntrega: datos.turnoEntrega,
        puntoRetiro: datos.puntoRetiro,
        observaciones: datos.observaciones
      };

      if (id) {
        // Enviar actualización a la API (PUT /api/pedidos/:id)
        await pedidoService.actualizar(id, payload);
      } else {
        // Enviar creación a la API (POST /api/pedidos)
        await pedidoService.crear(payload);
      }

      navigate('/pedidos'); // Redirección al listado general tras el éxito
    } catch (error) {
      // Capturamos las excepciones de negocio controladas en el backend (ej: 'CupoInsuficiente')
      setErrorServidor(error.response?.data?.error || 'No se pudo procesar la solicitud.');
    }
  };

  if (cargando) {
    return (
      <div>
        <Header />
        <div style={{ textAlign: 'center', marginTop: 50 }}>Cargando datos...</div>
      </div>
    );
  }

  return (
    <div>
      <Header />

      <div style={{ maxWidth: 500, margin: '30px auto', padding: 20, border: '1px solid #ccc', borderRadius: 8, backgroundColor: '#f9f9f9' }}>
        <h2 style={{ marginTop: 0, textAlign: 'center' }}>
          {id ? `Editar Pedido #${id}` : 'Nueva Solicitud de Vianda'}
        </h2>

        {errorServidor && (
          <div style={{ padding: 10, marginBottom: 15, backgroundColor: '#fcdede', color: '#c0392b', borderRadius: 4 }}>
            {errorServidor}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Campo: Selección de Menú */}
          <div style={{ marginBottom: 15 }}>
            <label style={{ display: 'block', marginBottom: 5, fontWeight: 'bold' }}>Selecciona tu Vianda:</label>
            <select 
              disabled={!!id} // El menú de un pedido existente no se puede cambiar por regla de negocio
              style={{ width: '100%', padding: '8px' }}
              {...register('menuId', { required: 'Debe seleccionar un menú de la lista.' })}
            >
              <option value="">-- Elige un Menú --</option>
              {menus.map(m => (
                <option key={m.id} value={m.id}>
                  {m.nombre} (${m.precio}) - Fecha: {m.fecha}
                </option>
              ))}
            </select>
            {errors.menuId && <p style={{ color: '#e74c3c', margin: '5px 0 0' }}>{errors.menuId.message}</p>}
          </div>

          {/* Campo: Fecha (Sincronizada con el menú seleccionado) */}
          <div style={{ marginBottom: 15 }}>
            <label style={{ display: 'block', marginBottom: 5, fontWeight: 'bold' }}>Fecha de Retiro/Entrega:</label>
            <input 
              type="date" 
              disabled={!!id} // La fecha del pedido no se puede editar
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
              {...register('fecha', { required: 'La fecha es obligatoria.' })}
            />
            {errors.fecha && <p style={{ color: '#e74c3c', margin: '5px 0 0' }}>{errors.fecha.message}</p>}
          </div>

          {/* Campo: Cantidad */}
          <div style={{ marginBottom: 15 }}>
            <label style={{ display: 'block', marginBottom: 5, fontWeight: 'bold' }}>Cantidad de Porciones:</label>
            <input 
              type="number" 
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
              {...register('cantidad', { 
                required: 'La cantidad es obligatoria.',
                min: { value: 1, message: 'La cantidad mínima es 1 porción.' }
              })}
            />
            {errors.cantidad && <p style={{ color: '#e74c3c', margin: '5px 0 0' }}>{errors.cantidad.message}</p>}
          </div>

          {/* Campo: Turno */}
          <div style={{ marginBottom: 15 }}>
            <label style={{ display: 'block', marginBottom: 5, fontWeight: 'bold' }}>Turno de Entrega:</label>
            <select style={{ width: '100%', padding: '8px' }} {...register('turnoEntrega')}>
              <option value="almuerzo">Almuerzo</option>
              <option value="cena">Cena</option>
            </select>
          </div>

          {/* Campo: Dirección / Punto de Retiro */}
          <div style={{ marginBottom: 15 }}>
            <label style={{ display: 'block', marginBottom: 5, fontWeight: 'bold' }}>Dirección de Entrega o Punto de Retiro:</label>
            <input 
              type="text" 
              placeholder="Ej: Campus - Buffet, o Calle Falsa 123"
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
              {...register('puntoRetiro', { required: 'Debes especificar un lugar de entrega.' })}
            />
            {errors.puntoRetiro && <p style={{ color: '#e74c3c', margin: '5px 0 0' }}>{errors.puntoRetiro.message}</p>}
          </div>

          {/* Campo: Observaciones */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', marginBottom: 5, fontWeight: 'bold' }}>Observaciones (Opcional):</label>
            <input 
              type="text" 
              placeholder="Ej: Sin sal, entregar caliente..."
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
              {...register('observaciones')}
            />
          </div>

          {/* Visualización del Total Estimado en tiempo real */}
          {menuSeleccionadoInfo && (
            <div style={{ padding: '12px', backgroundColor: '#e8f4f8', borderRadius: 4, marginBottom: 20, borderLeft: '4px solid #2980b9' }}>
              <span style={{ fontSize: '0.9em', color: '#34495e' }}>Precio Unitario: ${menuSeleccionadoInfo.precio}</span>
              <h4 style={{ margin: '5px 0 0', color: '#2c3e50' }}>
                Importe Total Estimado: ${cantidadSeleccionada * menuSeleccionadoInfo.precio}
              </h4>
            </div>
          )}

          {/* Botones de Envío */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button 
              type="submit" 
              disabled={isSubmitting} 
              style={{ flex: 1, padding: '10px', backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 'bold' }}
            >
              {isSubmitting ? 'Guardando...' : id ? 'Guardar Cambios' : 'Confirmar Pedido'}
            </button>
            <Link 
              to="/pedidos" 
              style={{ flex: 1, padding: '10px', backgroundColor: '#95a5a6', color: 'white', textDecoration: 'none', textAlign: 'center', borderRadius: 4, fontWeight: 'bold', boxSizing: 'border-box' }}
            >
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}