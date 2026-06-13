// src/pages/ResumenAdmin.jsx
import React, { useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import { pedidoService } from '../services/pedidoService.js';

export default function ResumenAdmin() {
  const [metricas, setMétricas] = useState([]);
  const [errorApi, setErrorApi] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarMétricas = async () => {
      try {
        const datos = await pedidoService.obtenerResumen();
        setMétricas(datos);
      } catch (err) {
        setErrorApi(err.response?.data?.error || 'Error al recuperar las métricas operativas.');
      } finally {
        setCargando(false);
      }
    };

    cargarMétricas();
  }, []);

  // Funciones auxiliares para calcular datos consolidados de la API en el cliente
  const obtenerTotalPedidos = () => {
    return metricas.reduce((sum, item) => sum + Number(item.cantidadPedidos), 0);
  };

  const obtenerIngresosConfirmados = () => {
    // Calculamos los ingresos esperados sumando únicamente pedidos en estado 'confirmado'
    const confirmado = metricas.find(item => item.estado === 'confirmado');
    return confirmado ? Number(confirmado.montoEstimado) : 0;
  };

  const obtenerPedidosPendientes = () => {
    const pendiente = metricas.find(item => item.estado === 'pendiente');
    return pendiente ? Number(pendiente.cantidadPedidos) : 0;
  };

  if (cargando) {
    return (
      <div>
        <Header />
        <div style={{ textAlign: 'center', marginTop: 50 }}>Cargando métricas de administración...</div>
      </div>
    );
  }

  const totalPedidos = obtenerTotalPedidos();
  const ingresosConfirmados = obtenerIngresosConfirmados();
  const pedidosPendientes = obtenerPedidosPendientes();

  return (
    <div>
      <Header />

      <div style={{ maxWidth: 900, margin: '20px auto', padding: 20 }}>
        <h2 style={{ marginBottom: 25, color: '#2c3e50', borderBottom: '2px solid #bdc3c7', paddingBottom: 10 }}>
          📊 Panel de Control Administrativo
        </h2>

        {errorApi && (
          <div style={{ padding: 10, marginBottom: 15, backgroundColor: '#fcdede', color: '#c0392b', borderRadius: 4 }}>
            {errorApi}
          </div>
        )}

        {/* Tarjetas de Información Agregada */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 35 }}>
          <div style={{ padding: 20, backgroundColor: '#ebf5fb', borderLeft: '5px solid #2980b9', borderRadius: 6 }}>
            <span style={{ fontSize: '0.9em', color: '#7f8c8d', fontWeight: 'bold' }}>Ingresos Estimados (Confirmados)</span>
            <h2 style={{ margin: '5px 0 0', color: '#2980b9', fontSize: '2em' }}>${ingresosConfirmados.toLocaleString()}</h2>
          </div>

          <div style={{ padding: 20, backgroundColor: '#fdf2e9', borderLeft: '5px solid #e67e22', borderRadius: 6 }}>
            <span style={{ fontSize: '0.9em', color: '#7f8c8d', fontWeight: 'bold' }}>Pedidos Pendientes de Entrega</span>
            <h2 style={{ margin: '5px 0 0', color: '#e67e22', fontSize: '2em' }}>{pedidosPendientes}</h2>
          </div>

          <div style={{ padding: 20, backgroundColor: '#eafaf1', borderLeft: '5px solid #2ecc71', borderRadius: 6 }}>
            <span style={{ fontSize: '0.9em', color: '#7f8c8d', fontWeight: 'bold' }}>Volumen de Solicitudes Totales</span>
            <h2 style={{ margin: '5px 0 0', color: '#2ecc71', fontSize: '2em' }}>{totalPedidos}</h2>
          </div>
        </div>

        {/* Detalle y Distribución por Estado */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 30 }}>
          
          {/* Tabla de Datos Crudos */}
          <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 20, backgroundColor: '#fff' }}>
            <h3 style={{ marginTop: 0, color: '#34495e', borderBottom: '1px solid #eee', paddingBottom: 10 }}>Pedidos por Estado</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 10 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '2px solid #ddd', color: '#7f8c8d', fontSize: '0.9em' }}>
                  <th style={{ padding: 8 }}>Estado</th>
                  <th style={{ padding: 8, textAlign: 'center' }}>Cantidad</th>
                  <th style={{ padding: 8, textAlign: 'right' }}>Monto Estimado</th>
                </tr>
              </thead>
              <tbody>
                {metricas.map((item) => (
                  <tr key={item.estado} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: 10, fontWeight: 'bold', textTransform: 'uppercase', fontSize: '0.9em' }}>
                      {item.estado}
                    </td>
                    <td style={{ padding: 10, textAlign: 'center' }}>
                      {item.cantidadPedidos}
                    </td>
                    <td style={{ padding: 10, textAlign: 'right', fontWeight: 'bold' }}>
                      ${Number(item.montoEstimado).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Gráfico Visual en Barras con CSS Puro */}
          <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 20, backgroundColor: '#fff' }}>
            <h3 style={{ marginTop: 0, color: '#34495e', borderBottom: '1px solid #eee', paddingBottom: 10 }}>Distribución Porcentual</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 15, marginTop: 15 }}>
              {metricas.map((item) => {
                const porcentaje = totalPedidos > 0 
                  ? Math.round((Number(item.cantidadPedidos) * 100) / totalPedidos) 
                  : 0;

                // Color dinámico según el estado
                const colorBarra = 
                  item.estado === 'pendiente' ? '#f1c40f' : 
                  item.estado === 'confirmado' ? '#3498db' : 
                  item.estado === 'entregado' ? '#2ecc71' : '#e74c3c';

                return (
                  <div key={item.estado}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85em', marginBottom: 5 }}>
                      <span style={{ fontWeight: 'bold', textTransform: 'uppercase' }}>{item.estado}</span>
                      <span>{item.cantidadPedidos} pedidos ({porcentaje}%)</span>
                    </div>
                    {/* Contenedor de la barra de progreso */}
                    <div style={{ width: '100%', backgroundColor: '#ecf0f1', borderRadius: 4, height: 10, overflow: 'hidden' }}>
                      <div style={{ width: `${porcentaje}%`, backgroundColor: colorBarra, height: '100%', transition: 'width 0.5s ease-in-out' }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}