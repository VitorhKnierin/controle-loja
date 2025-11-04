import React from 'react';
import { Link, useLocation } from 'react-router-dom';

function Navbar() {
  const location = useLocation();

  // Esconde o Navbar inteiro se estiver na tela de login
  if (location.pathname === "/login") {
    return null;
  }

  return (
    <nav style={{ padding: '20px', background: '#222', color: '#fff' }}>
      <Link to="/" style={{ margin: '0 20px', color: '#fff' }}>Dashboard</Link>
      <Link to="/products" style={{ margin: '0 20px', color: '#fff' }}>Produtos</Link>
      <Link to="/customers" style={{ margin: '0 20px', color: '#fff' }}>Clientes</Link>
      <Link to="/sales" style={{ margin: '0 20px', color: '#fff' }}>Vendas</Link>
    </nav>
  );
}

export default Navbar;