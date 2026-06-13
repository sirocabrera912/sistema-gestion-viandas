// src/pages/DetallePedido.jsx
import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import { pedidoService } from '../services/pedidoService.js';
import { AuthContext } from '../context/AuthContext.jsx';

export default function DetallePedido() {
  const { id } = useParams(); // Extraemos el ID dinámico de la URL
  const { user } = useContext(AuthContext);

  const [pedido, setPedido] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [errorApi, setErrorApi] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarInformacion = async () => {
      try {
        // Ejecutamos ambas llamadas asíncronas en paralelo usando Promise.all
        const [datosPedido, datosHistorial] = await Promise.all([
          pedidoService.obtenerPorId(id),
          pedidoService.obtenerHistorial(id)
        ]);

        setPedido(datosPedido);
        setHistorial(datosHistorial);
      } catch (err) {
        setErrorApi(err.response?.data?.error || 'Error al recuperar el detalle del pedido.');
      } finally {
        setCargando(false);
      }
    };

    cargarInformacion();
  }, [id]);

  // Función auxiliar para parsear y renderizar de forma segura los valores JSON de la auditoría
  const renderizarValoresAuditoria = (valorJSON) => {
    if (!valorJSON) return <span style={{ color: '#7f8c8d', fontStyle: 'italic' }}>N/A</span>;
    try {
      const objeto = JSON.parse(valorJSON);
      
      // Si es una cadena JSON que representa el estado del pedido, mostramos solo las propiedades clave
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.88em', minWidth: 150 }}>
          <div>
            <span style={{ fontSize: '0.85em', color: '#7f8c8d' }}>Estado:</span>{' '}
            <span style={{ 
              padding: '2px 6px', 
              borderRadius: 10, 
              fontSize: '0.8em',
              fontWeight: 'bold',
              backgroundColor: objeto.estado === 'pendiente' ? '#ffeaa7' : objeto.estado === 'confirmado' ? '#74b9ff' : objeto.estado === 'entregado' ? '#55efc4' : '#ff7675',
              color: objeto.estado === 'pendiente' ? '#b7791f' : objeto.estado === 'confirmado' ? '#2b6cb0' : objeto.estado === 'entregado' ? '#276749' : '#9b2c2c'
            }}>
              {objeto.estado.toUpperCase()}
            </span>
          </div>
          <div>
            <span style={{ fontSize: '0.85em', color: '#7f8c8d' }}>Cant:</span>{' '}
            <strong>{objeto.cantidad} porciones</strong>
          </div>
          <div>
            <span style={{ fontSize: '0.85em', color: '#7f8c8d' }}>Total:</span>{' '}
            <strong style={{ color: '#27ae60' }}>${objeto.total}</strong>
          </div>
        </div>
      );
    } catch (e) {
      // Si el valor no es un JSON estructurado (ej. un texto plano antiguo), lo muestra como texto simple
      return <span style={{ fontSize: '0.9em' }}>{valorJSON}</span>;
    }
  };

  if (cargando) {
    return (
      <div>
        <Header />
        <div style={{ textAlign: 'center', marginTop: 50 }}>Cargando información del pedido...</div>
      </div>
    );
  }

  return (
    <div>
      <Header />

      <div style={{ maxWidth: 800, margin: '20px auto', padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ margin: 0 }}>Detalle de Pedido #{id}</h2>
          <Link to="/pedidos" style={{ padding: '8px 15px', backgroundColor: '#95a5a6', color: 'white', textDecoration: 'none', borderRadius: 4, fontWeight: 'bold' }}>
            Volver al Listado
          </Link>
        </div>

        {errorApi && (
          <div style={{ padding: 10, marginBottom: 15, backgroundColor: '#fcdede', color: '#c0392b', borderRadius: 4 }}>
            {errorApi}
          </div>
        )}

        {pedido && (
          <div style={{ border: '1px solid #ccc', borderRadius: 8, padding: 20, backgroundColor: '#fdfdfd', marginBottom: 30 }}>
            <h3 style={{ marginTop: 0, borderBottom: '1px solid #ddd', paddingBottom: 10, color: '#2c3e50' }}>Datos de la Solicitud</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
              <p><strong>Menú Solicitado:</strong> {pedido.menu?.nombre} (${pedido.menu?.precio})</p>
              <p><strong>Fecha de Entrega:</strong> {pedido.fecha}</p>
              <p><strong>Cantidad de Porciones:</strong> {pedido.cantidad}</p>
              <p><strong>Turno:</strong> {pedido.turnoEntrega.toUpperCase()}</p>
              <p><strong>Punto / Dirección:</strong> {pedido.direccion}</p>
              <p><strong>Observaciones:</strong> {pedido.observaciones || <span style={{ color: '#7f8c8d' }}>Sin observaciones</span>}</p>
              <p><strong>Importe Cobrado:</strong> <strong style={{ color: '#27ae60' }}>${pedido.total}</strong></p>
              <p>
                <strong>Estado de Entrega:</strong>{' '}
                <span style={{ 
                  padding: '3px 8px', 
                  borderRadius: 12, 
                  fontSize: '0.85em',
                  fontWeight: 'bold',
                  backgroundColor: pedido.estado === 'pendiente' ? '#ffeaa7' : pedido.estado === 'confirmado' ? '#74b9ff' : pedido.estado === 'entregado' ? '#55efc4' : '#ff7675',
                  color: pedido.estado === 'pendiente' ? '#d63031' : pedido.estado === 'confirmado' ? '#0984e3' : pedido.estado === 'entregado' ? '#00b894' : '#d63031'
                }}>
                  {pedido.estado.toUpperCase()}
                </span>
              </p>
            </div>
          </div>
        )}

        {/* Sección de Auditoría (Historial) */}
        <div>
          <h3 style={{ color: '#2c3e50', borderBottom: '2px solid #34495e', paddingBottom: 10 }}>Historial de Auditoría y Cambios</h3>
          
          {historial.length > 0 ? (
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 15 }}>
              <thead>
                <tr style={{ backgroundColor: '#f5f6fa', borderBottom: '2px solid #bdc3c7', textAlign: 'left' }}>
                  <th style={{ padding: 10 }}>Acción</th>
                  <th style={{ padding: 10 }}>Operador</th>
                  <th style={{ padding: 10 }}>Fecha y Hora</th>
                  <th style={{ padding: 10 }}>Estado Anterior</th>
                  <th style={{ padding: 10 }}>Estado Nuevo</th>
                </tr>
              </thead>
              <tbody>
                {historial.sort((a, b) => new Date(b.fechaHora) - new Date(a.fechaHora)).map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: 10, fontWeight: 'bold', color: '#2980b9' }}>
                      {item.accion.toUpperCase()}
                    </td>
                    <td style={{ padding: 10 }}>
                      {item.usuario?.nombre} <span style={{ fontSize: '0.85em', color: '#7f8c8d' }}>({item.usuario?.rol})</span>
                    </td>
                    <td style={{ padding: 10 }}>
                      {new Date(item.fechaHora).toLocaleString()}
                    </td>
                    <td style={{ padding: 10 }}>
                      {renderizarValoresAuditoria(item.valorAnterior)}
                    </td>
                    <td style={{ padding: 10 }}>
                      {renderizarValoresAuditoria(item.valorNuevo)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{ color: '#7f8c8d', fontStyle: 'italic', marginTop: 15 }}>No hay registros de historial de auditoría cargados para este pedido.</p>
          )}
        </div>
      </div>
    </div>
  );
}