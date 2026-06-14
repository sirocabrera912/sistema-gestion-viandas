// src/components/TablaPedidos.jsx
import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';

export default function TablaPedidos({ pedidos, onAccion }) {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const esAdmin = user?.rol === 'admin';

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 10 }}>
      <thead>
        <tr style={{ backgroundColor: '#ecf0f1', borderBottom: '2px solid #bdc3c7', textAlign: 'left' }}>
          <th style={{ padding: 10 }}>ID</th>
          <th style={{ padding: 10 }}>Menú</th>
          <th style={{ padding: 10 }}>Fecha Entrega</th>
          <th style={{ padding: 10 }}>Cantidad</th>
          <th style={{ padding: 10 }}>Total</th>
          <th style={{ padding: 10 }}>Estado</th>
          <th style={{ padding: 10 }}>Dirección / Punto</th>
          <th style={{ padding: 10, textAlign: 'center' }}>Acciones</th>
        </tr>
      </thead>
      <tbody>
        {pedidos.map((p) => (
          <tr key={p.id} style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: 10 }}>{p.id}</td>
            <td style={{ padding: 10 }}>{p.menu?.nombre || `Menú ID: ${p.menuId}`}</td>
            <td style={{ padding: 10 }}>{p.fecha}</td>
            <td style={{ padding: 10 }}>{p.cantidad}</td>
            <td style={{ padding: 10 }}>${p.total}</td>
            <td style={{ padding: 10 }}>
              <span style={{ 
                padding: '3px 8px', 
                borderRadius: 12, 
                fontSize: '0.85em',
                fontWeight: 'bold',
                backgroundColor: p.estado === 'pendiente' ? '#ffeaa7' : p.estado === 'confirmado' ? '#74b9ff' : p.estado === 'entregado' ? '#55efc4' : '#ff7675',
                color: p.estado === 'pendiente' ? '#d63031' : p.estado === 'confirmado' ? '#0984e3' : p.estado === 'entregado' ? '#00b894' : '#d63031'
              }}>
                {p.estado.toUpperCase()}
              </span>
            </td>
            <td style={{ padding: 10 }}>{p.direccion}</td>
            <td style={{ padding: 10, display: 'flex', gap: 5, justifyContent: 'center' }}>
              <button 
                onClick={() => navigate(`/pedidos/${p.id}`)} 
                style={{ padding: '4px 8px', backgroundColor: '#34495e', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
              >
                Ver Detalle
              </button>

              {/* Acciones para el Usuario Común */}
              {!esAdmin && (
                <>
                  {['pendiente', 'confirmado'].includes(p.estado) && (
                    <button 
                      onClick={() => onAccion(p.id, 'cancelar')} 
                      style={{ padding: '4px 8px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
                    >
                      Cancelar
                    </button>
                  )}
                  {/* CORRECCIÓN: El botón Editar ahora se renderiza tanto en pendiente como en confirmado */}
                  {['pendiente', 'confirmado'].includes(p.estado) && (
                    <button 
                      onClick={() => navigate(`/pedidos/editar/${p.id}`)} 
                      style={{ padding: '4px 8px', backgroundColor: '#f1c40f', color: 'black', border: 'none', borderRadius: 4, cursor: 'pointer' }}
                    >
                      Editar
                    </button>
                  )}
                </>
              )}

              {/* Acciones Exclusivas de Administrador */}
              {esAdmin && (
                <>
                  {p.estado === 'pendiente' && (
                    <>
                      <button 
                        onClick={() => onAccion(p.id, 'confirmar')} 
                        style={{ padding: '4px 8px', backgroundColor: '#2ecc71', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
                      >
                        Confirmar
                      </button>
                      <button 
                        onClick={() => onAccion(p.id, 'cancelar')} 
                        style={{ padding: '4px 8px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
                      >
                        Rechazar
                      </button>
                    </>
                  )}
                  {p.estado === 'confirmado' && (
                    <button 
                      onClick={() => onAccion(p.id, 'entregar')} 
                      style={{ padding: '4px 8px', backgroundColor: '#1abc9c', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
                    >
                      Entregar
                    </button>
                  )}
                </>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}