import React from 'react';
import ProductForm from '../components/ProductForm';
import ProductList from '../components/ProductList';
import "./products.css";

export default function Products() {
  return (
    <div className="products-page">
      <div className="products-container">
        <h1 className="products-title">Gerenciamento de Produtos</h1>

        <div className="products-section">
          <h2 className="section-title">Adicionar Produto</h2>
          <ProductForm />
        </div>

        <div className="products-section">
          <h2 className="section-title">Lista de Produtos</h2>
          <ProductList />
        </div>
      </div>
    </div>
  );
}