import React from 'react';
import { Link } from 'react-router-dom';

export default function PaginaNoEncontrada() {
  return (
    <div style={{ textAlign: 'center', padding: 50 }}>
      <h2>Error 404 - Página no encontrada</h2>
      <p>La dirección URL ingresada no coincide con ningún recurso del sistema.</p>
      <Link to="/pedidos">Volver al Listado de Pedidos</Link>
    </div>
  );
}