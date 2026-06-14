// src/pages/ListadoPedidos.jsx
import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Filtros from '../components/Filtros.jsx';
import TablaPedidos from '../components/TablaPedidos.jsx';
import { pedidoService } from '../services/pedidoService.js';
import { AuthContext } from '../context/AuthContext.jsx';

export default function ListadoPedidos() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [pedidos, setPedidos] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [filtros, setFiltros] = useState({});
  const [errorApi, setErrorServidor] = useState('');

  const limite = 10; // Cantidad de pedidos por página

  const cargarPedidos = async () => {
    setErrorServidor('');
    try {
      const query = {
        pagina: pagina,
        limite: limite,
        ...filtros
      };
      const respuesta = await pedidoService.obtenerTodos(query);
      setPedidos(respuesta.rows);
      setTotalCount(respuesta.count);
    } catch (err) {
      setErrorServidor(err.response?.data?.error || 'Error al obtener la lista de pedidos');
    }
  };

  // Se vuelve a disparar la carga si cambia la página o se aplican filtros
  useEffect(() => {
    cargarPedidos();
  }, [pagina, filtros]);

  const handleFiltrar = (nuevosFiltros) => {
    setFiltros(nuevosFiltros);
    setPagina(1); // Al filtrar, volvemos siempre a la primera página de resultados
  };

  const handleAccionPedido = async (id, accion) => {
    setErrorServidor('');
    try {
      if (accion === 'cancelar') await pedidoService.cancelar(id);
      if (accion === 'confirmar') await pedidoService.confirmar(id);
      if (accion === 'entregar') await pedidoService.entregar(id);
      
      // Recargamos el listado para reflejar la modificación de estado y el cambio de cupos
      await cargarPedidos();
    } catch (err) {
      setErrorServidor(err.response?.data?.error || 'No se pudo realizar la acción');
    }
  };

  const totalPaginas = Math.ceil(totalCount / limite);

  return (
    <div>
      <Header />
      
      <div style={{ padding: '0 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2>Gestión de Pedidos</h2>
          {user?.rol === 'usuario' && (
            <button 
              onClick={() => navigate('/pedidos/nuevo')} 
              style={{ padding: '10px 15px', backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 'bold' }}
            >
              + Nueva Vianda
            </button>
          )}
        </div>

        {errorApi && (
          <div style={{ padding: 10, marginBottom: 15, backgroundColor: '#fcdede', color: '#c0392b', borderRadius: 4 }}>
            {errorApi}
          </div>
        )}

        <Filtros onFiltrar={handleFiltrar} />

        {pedidos.length > 0 ? (
          <>
            <TablaPedidos pedidos={pedidos} onAccion={handleAccionPedido} />
            
            {/* Paginador */}
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 15, marginTop: 25 }}>
              <button 
                disabled={pagina === 1} 
                onClick={() => setPagina(pagina - 1)}
                style={{ padding: '5px 10px', cursor: pagina === 1 ? 'not-allowed' : 'pointer' }}
              >
                Anterior
              </button>
              <span>Página {pagina} de {totalPaginas || 1} ({totalCount} pedidos en total)</span>
              <button 
                disabled={pagina === totalPaginas || totalPaginas === 0} 
                onClick={() => setPagina(pagina + 1)}
                style={{ padding: '5px 10px', cursor: (pagina === totalPaginas || totalPaginas === 0) ? 'not-allowed' : 'pointer' }}
              >
                Siguiente
              </button>
            </div>
          </>
        ) : (
          <p style={{ textAlign: 'center', padding: 40, color: '#7f8c8d' }}>No se encontraron pedidos cargados.</p>
        )}
      </div>
    </div>
  );
}