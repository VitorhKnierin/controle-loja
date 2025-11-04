import React from 'react';
import { useAppContext } from '../context/AppContext';
import SaleForm from '../components/SaleForm';
import SaleList from '../components/SaleList';
import './sales.css'; 


export default function Sales() {
  const { customers, products, setProducts, sales, setSales } = useAppContext();

  return (
    <div className='sales-page'>
      <div className='sales-conteiner'>
      <h1 className= 'sales-titles'>Gerenciar Vendas</h1>
      <SaleForm />
      <SaleList />
      </div>
    </div>
  );
}