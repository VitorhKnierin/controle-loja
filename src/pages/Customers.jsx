import React from 'react'; 
import { useAppContext } from '../context/AppContext';
import CustomerForm from '../components/CustomerForm';
import CustomerList from '../components/CustomerList';
import './customers.css'; // importante!

export default function Customers() {
  return (
    <div className="customers-page">
      <div className="customers-container">
        <h1 className="customers-title">Gerenciar Clientes</h1>
        <CustomerForm />
        <CustomerList />
      </div>
    </div>
  );
}