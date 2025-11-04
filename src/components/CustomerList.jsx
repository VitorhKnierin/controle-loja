import React, { useState } from "react";
import { useAppContext } from "../context/AppContext";

export default function CustomerList() {
  const { customers, deleteCustomer } = useAppContext();
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  function handleDelete(id) {
    if (window.confirm("Deseja realmente excluir este cliente?")) {
      deleteCustomer(id);
    }
  }

  return (
    <div>
      <h2>Clientes Cadastrados</h2>
      <ul className="customers-ul">
        {customers.map((c) => (
          <li className="customers-item" key={c.id}>
            <span className="customer-name">
              #{c.codigo} - {c.nome}
            </span>
            <div>
              <button
                className="customers-btn"
                onClick={() => setSelectedCustomer(c)}
              >
                👤
              </button>
              <button
                className="customers-btn delete-btn"
                onClick={() => handleDelete(c.id)}
              >
                Excluir
              </button>
            </div>
          </li>
        ))}
      </ul>

      {selectedCustomer && (
        <div className="customer-modal">
          <div className="customer-modal-content">
            <h3>
              #{selectedCustomer.codigo} - {selectedCustomer.nome}
            </h3>
            <p>
              <b>Telefone:</b> {selectedCustomer.telefone}
            </p>
            <p>
              <b>CPF:</b> {selectedCustomer.cpf}
            </p>
            <p>
              <b>Email:</b> {selectedCustomer.email || "Não informado"}
            </p>
            <p>
              <b>Data de Nascimento:</b>{" "}
              {selectedCustomer.aniversario || "Não informado"}
            </p>
            <p>
              <b>Endereço:</b> {selectedCustomer.endereco || "Não informado"}
            </p>
            <p>
              <small>
                Criado em:{" "}
                {selectedCustomer.createdAt
                  ? new Date(selectedCustomer.createdAt).toLocaleDateString(
                      "pt-BR"
                    )
                  : "Sem data"}
              </small>
            </p>
            <button
              className="customers-btn"
              onClick={() => setSelectedCustomer(null)}
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}