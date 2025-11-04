import React, { useState } from "react";
import { useAppContext } from "../context/AppContext";

export default function CustomerForm() {
  const { addCustomer, customers } = useAppContext();

  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [aniversario, setAniversario] = useState("");
  const [cpf, setCpf] = useState("");
  const [endereco, setEndereco] = useState("");

  // Máscaras
  const formatCPF = (value) =>
    value
      .replace(/\D/g, "")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
      .slice(0, 14);

  const formatTelefone = (value) =>
    value
      .replace(/\D/g, "")
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{5})(\d)/, "$1-$2")
      .slice(0, 15);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!nome || !telefone || !cpf || !aniversario) {
      alert("Nome, telefone, aniversário e CPF são obrigatórios!");
      return;
    }

    // Código sequencial — sempre busca o menor número disponível
    const usados = new Set(customers.map((c) => parseInt(c.codigo, 10)));
    let codigo = 1;
    while (usados.has(codigo)) codigo++;
    const codigoFormatado = codigo.toString().padStart(3, "0");

    const novoCliente = {
      nome,
      telefone,
      email,
      aniversario,
      cpf,
      endereco,
      codigo: codigoFormatado,
      createdAt: new Date().toISOString(),
    };

    await addCustomer(novoCliente);

    // Reset
    setNome("");
    setTelefone("");
    setEmail("");
    setAniversario("");
    setCpf("");
    setEndereco("");
  }

  return (
    <div style={{ marginBottom: "30px" }}>
      <h2>Cadastrar Cliente</h2>
      <form onSubmit={handleSubmit} className="customers-form">
        
        <div className="form-row">
          <input
            type="text"
            placeholder="Nome *"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Telefone *"
            value={telefone}
            onChange={(e) => setTelefone(formatTelefone(e.target.value))}
            required
          />
        </div>

        <div className="form-row">
          <input
            type="email"
            placeholder="E-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="date"
            placeholder="Aniversário *"
            value={aniversario}
            onChange={(e) => setAniversario(e.target.value)}
            required
          />
        </div>

        <div className="form-row">
          <input
            type="text"
            placeholder="CPF *"
            value={cpf}
            onChange={(e) => setCpf(formatCPF(e.target.value))}
            required
          />
          <input
            type="text"
            placeholder="Endereço"
            value={endereco}
            onChange={(e) => setEndereco(e.target.value)}
          />
        </div>

        <button type="submit" className="customers-btn customers-btn--wide">
          Adicionar Cliente
        </button>
      </form>
    </div>
  );
}
