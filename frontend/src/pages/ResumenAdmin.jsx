// src/pages/ResumenAdmin.jsx
import React, { useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import { menuService } from '../services/menuService.js';
import { pedidoService } from '../services/pedidoService.js';

export default function ResumenAdmin() {
  const [metricas, setMétricas] = useState([]);
  const [menus, setMenus] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [errorApi, setErrorApi] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarTodo = async () => {
      try {
        // Realizamos las tres consultas en paralelo
        const [datosMetricas, datosMenus, datosPedidos] = await Promise.all([
          pedidoService.obtenerResumen(),
          menuService.obtenerTodos(),
          pedidoService.obtenerTodos({ limite: 1000 }) // Traemos todos los pedidos históricos para calcular métricas
        ]);

        setMétricas(datosMetricas);
        setMenus(datosMenus);
        setPedidos(datosPedidos.rows || []);
      } catch (err) {
        setErrorApi(err.response?.data?.error || 'Error al recuperar las métricas operativas.');
      } finally {
        setCargando(false);
      }
    };

    cargarTodo();
  }, []);

  // 1. Obtener ingresos esperados sumando únicamente pedidos en estado 'confirmado'
  const obtenerIngresosConfirmados = () => {
    const confirmado = metricas.find(item => item.estado === 'confirmado');
    return confirmado ? Number(confirmado.montoEstimado) : 0;
  };

  // 2. Obtener cantidad de viandas pendientes de entrega (pendiente + confirmado)
  const obtenerPedidosPendientesEntrega = () => {
    return pedidos.filter(p => ['pendiente', 'confirmado'].includes(p.estado))
      .reduce((sum, p) => sum + p.cantidad, 0);
  };

  // 3. Calcular los cupos restantes de cada menú en tiempo real
  const calcularCupoRestanteMenu = (menu) => {
    // Filtramos los pedidos activos que consumen cupo para este menú específico en su fecha
    const pedidosActivos = pedidos.filter(p => 
      Number(p.menuId) === Number(menu.id) &&
      p.fecha === menu.fecha &&
      ['pendiente', 'confirmado'].includes(p.estado)
    );
    const sumatoriaConsumida = pedidosActivos.reduce((sum, p) => sum + p.cantidad, 0);
    const restante = menu.cupoDiario - sumatoriaConsumida;
    return restante < 0 ? 0 : restante;
  };

  // 4. Agrupar la cantidad de porciones pendientes agrupadas por Fecha
  const obtenerPedidosPendientesPorFecha = () => {
    const agrupados = {};
    const pedidosPendientes = pedidos.filter(p => ['pendiente', 'confirmado'].includes(p.estado));
    
    pedidosPendientes.forEach(p => {
      agrupados[p.fecha] = (agrupados[p.fecha] || 0) + p.cantidad;
    });

    // Convertimos a array ordenado cronológicamente
    return Object.entries(agrupados).sort((a, b) => a[0].localeCompare(b[0]));
  };

  if (cargando) {
    return (
      <div>
        <Header />
        <div style={{ textAlign: 'center', marginTop: 50 }}>Cargando métricas de administración...</div>
      </div>
    );
  }

  const ingresosConfirmados = obtenerIngresosConfirmados();
  const viandasPendientesEntrega = obtenerPedidosPendientesEntrega();
  const pendientesPorFecha = obtenerPedidosPendientesPorFecha();

  return (
    <div>
      <Header />

      <div style={{ maxWidth: 1000, margin: '20px auto', padding: 20 }}>
        <h2 style={{ marginBottom: 25, color: '#2c3e50', borderBottom: '2px solid #bdc3c7', paddingBottom: 10 }}>
          📊 Panel de Control Administrativo
        </h2>

        {errorApi && (
          <div style={{ padding: 10, marginBottom: 15, backgroundColor: '#fcdede', color: '#c0392b', borderRadius: 4 }}>
            {errorApi}
          </div>
        )}

        {/* Tarjetas de Información Agregada Corregidas */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 35 }}>
          <div style={{ padding: 20, backgroundColor: '#ebf5fb', borderLeft: '5px solid #2980b9', borderRadius: 6 }}>
            <span style={{ fontSize: '0.9em', color: '#7f8c8d', fontWeight: 'bold' }}>Ingresos Estimados (Pedidos Confirmados)</span>
            <h2 style={{ margin: '5px 0 0', color: '#2980b9', fontSize: '2em' }}>${ingresosConfirmados.toLocaleString()}</h2>
          </div>

          <div style={{ padding: 20, backgroundColor: '#fdf2e9', borderLeft: '5px solid #e67e22', borderRadius: 6 }}>
            <span style={{ fontSize: '0.9em', color: '#7f8c8d', fontWeight: 'bold' }}>Total Viandas Pendientes de Entrega</span>
            <h2 style={{ margin: '5px 0 0', color: '#e67e22', fontSize: '2em' }}>{viandasPendientesEntrega} porciones</h2>
          </div>
        </div>

        {/* Primera Sección: Pedidos por Estado y Pendientes por Fecha */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 30, marginBottom: 40 }}>
          
          {/* Tabla: Pedidos por Estado */}
          <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 20, backgroundColor: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
            <h3 style={{ marginTop: 0, color: '#2c3e50', borderBottom: '1px solid #eee', paddingBottom: 10 }}>Volumen por Estado</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 10 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '2px solid #ddd', color: '#7f8c8d', fontSize: '0.9em' }}>
                  <th style={{ padding: 8 }}>Estado</th>
                  <th style={{ padding: 8, textAlign: 'center' }}>Cantidad Pedidos</th>
                  <th style={{ padding: 8, textAlign: 'right' }}>Monto Bruto</th>
                </tr>
              </thead>
              <tbody>
                {metricas.map((item) => (
                  <tr key={item.estado} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: 10, fontWeight: 'bold', textTransform: 'uppercase', fontSize: '0.88em' }}>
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

          {/* Tabla: Pedidos Pendientes por Fecha (NUEVO REQUERIMIENTO) */}
          <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 20, backgroundColor: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
            <h3 style={{ marginTop: 0, color: '#2c3e50', borderBottom: '1px solid #eee', paddingBottom: 10 }}>Pedidos Pendientes por Fecha</h3>
            {pendientesPorFecha.length > 0 ? (
              <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 10 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '2px solid #ddd', color: '#7f8c8d', fontSize: '0.9em' }}>
                    <th style={{ padding: 8 }}>Fecha de Retiro</th>
                    <th style={{ padding: 8, textAlign: 'center' }}>Viandas a Preparar</th>
                  </tr>
                </thead>
                <tbody>
                  {pendientesPorFecha.map(([fecha, cantidad]) => (
                    <tr key={fecha} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: 10, fontWeight: 'bold', color: '#34495e' }}>{fecha}</td>
                      <td style={{ padding: 10, textAlign: 'center', fontWeight: 'bold', color: '#e67e22' }}>
                        {cantidad} porciones
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ color: '#7f8c8d', textAlign: 'center', padding: 20 }}>No hay entregas pendientes programadas.</p>
            )}
          </div>

        </div>

        {/* Segunda Sección: Cupos Restantes por Menú (NUEVO REQUERIMIENTO) */}
        <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 20, backgroundColor: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <h3 style={{ marginTop: 0, color: '#2c3e50', borderBottom: '1px solid #eee', paddingBottom: 10 }}>Control de Cupos Disponibles por Menú</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 15 }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '2px solid #ddd', color: '#7f8c8d', fontSize: '0.9em' }}>
                <th style={{ padding: 8 }}>Menú</th>
                <th style={{ padding: 8 }}>Clasificación</th>
                <th style={{ padding: 8 }}>Fecha Disponible</th>
                <th style={{ padding: 8, textAlign: 'center' }}>Cupo Inicial</th>
                <th style={{ padding: 8, textAlign: 'center' }}>Cupo Restante</th>
                <th style={{ padding: 8, textAlign: 'center' }}>Disponibilidad</th>
              </tr>
            </thead>
            <tbody>
              {menus.map((m) => {
                const cupoRestante = calcularCupoRestanteMenu(m);
                const porcentajeRestante = Math.round((cupoRestante * 100) / m.cupoDiario);

                return (
                  <tr key={m.id} style={{ borderBottom: '1px solid #eee', backgroundColor: !m.activo ? '#faf9f9' : 'transparent' }}>
                    <td style={{ padding: 10 }}>
                      <strong>{m.nombre}</strong> {!m.activo && <span style={{ color: '#e74c3c', fontSize: '0.8em', fontWeight: 'bold' }}>(Inactivo)</span>}
                    </td>
                    <td style={{ padding: 10, textTransform: 'uppercase', fontSize: '0.85em' }}>{m.tipo}</td>
                    <td style={{ padding: 10 }}>{m.fecha}</td>
                    <td style={{ padding: 10, textAlign: 'center' }}>{m.cupoDiario}</td>
                    <td style={{ padding: 10, textAlign: 'center', fontWeight: 'bold', color: cupoRestante === 0 ? '#e74c3c' : '#27ae60' }}>
                      {cupoRestante}
                    </td>
                    <td style={{ padding: 10, textAlign: 'center' }}>
                      <span style={{ 
                        padding: '2px 8px', 
                        borderRadius: 10, 
                        fontSize: '0.82em',
                        fontWeight: 'bold',
                        backgroundColor: cupoRestante === 0 ? '#fce4e4' : '#eafaf1',
                        color: cupoRestante === 0 ? '#c0392b' : '#2ecc71'
                      }}>
                        {cupoRestante === 0 ? 'AGOTADO' : `${porcentajeRestante}% Disp.`}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}