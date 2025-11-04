
import React, { useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { useAppContext } from "../context/AppContext";

// Recharts
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import "@fortawesome/fontawesome-free/css/all.min.css";
import "./dashboard.css";

export default function Dashboard() {
  const { logout } = useAuth();
  const { sales, customers } = useAppContext();

  // ---------------- Resumo ----------------
  const calcularResumo = (dias) => {
    const agora = new Date();
    const limite = new Date();
    limite.setDate(agora.getDate() - dias);

    const filtradas = sales.filter((v) => new Date(v.data) >= limite);
    const total = filtradas.reduce((acc, v) => acc + v.valorTotal, 0);

    return { vendas: filtradas.length, total };
  };

  const diario = useMemo(() => calcularResumo(1), [sales]);
  const semanal = useMemo(() => calcularResumo(7), [sales]);
  const mensal = useMemo(() => calcularResumo(30), [sales]);

  // ---------------- Cliente da semana/mês ----------------
  const calcularClienteTop = (dias) => {
    const agora = new Date();
    const limite = new Date();
    limite.setDate(agora.getDate() - dias);

    const totais = {};
    sales.forEach((venda) => {
      if (new Date(venda.data) >= limite) {
        const clienteId = venda.clienteId || venda.cliente;
        if (!clienteId) return;
        totais[clienteId] = (totais[clienteId] || 0) + venda.valorTotal;
      }
    });

    const top = Object.entries(totais).sort((a, b) => b[1] - a[1])[0];
    if (!top) return null;

    const cliente = customers.find(
      (c) => c.id === top[0] || c.nome === top[0]
    );
    return cliente ? { nome: cliente.nome, total: top[1] } : null;
  };

  const clienteDaSemana = useMemo(
    () => calcularClienteTop(7),
    [sales, customers]
  );
  const clienteDoMes = useMemo(
    () => calcularClienteTop(30),
    [sales, customers]
  );

  // ---------------- Vendas por mês ----------------
  const vendasPorMes = useMemo(() => {
    const agrupado = {};
    sales.forEach((venda) => {
      const data = new Date(venda.data);
      const chave = `${data.getFullYear()}-${String(
        data.getMonth() + 1
      ).padStart(2, "0")}`;
      if (!agrupado[chave]) agrupado[chave] = 0;
      agrupado[chave] += venda.valorTotal;
    });
    return Object.entries(agrupado).map(([mes, total]) => ({
      mes,
      total: parseFloat(total.toFixed(2)),
    }));
  }, [sales]);

  // ---------------- Itens mais vendidos ----------------
  const maisVendidos = useMemo(() => {
    const agora = new Date();
    const limite = new Date();
    limite.setMonth(agora.getMonth() - 1);

    const contador = {};
    sales.forEach((venda) => {
      if (new Date(venda.data) >= limite) {
        venda.produtos.forEach((p) => {
          contador[p.tipo] = (contador[p.tipo] || 0) + 1;
        });
      }
    });

    return Object.entries(contador)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [sales]);

  // ---------------- Aniversariantes ----------------
  const aniversariantesHoje = useMemo(() => {
    const hoje = new Date();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    return customers.filter((c) => {
      if (!c?.aniversario) return false;
      const dataStr = String(c.aniversario);
      if (dataStr.length < 5) return false;
      return dataStr.slice(5) === `${mes}-${dia}`;
    });
  }, [customers]);

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <h1 className="dashboard-title">Análise de dados</h1>
        <p className="dashboard-welcome">Bem-vindo ao sistema 👋</p>

        {/* Resumo com ícones */}
        <div className="dashboard-summary">
          <div className="summary-card blue">
            <i className="fas fa-calendar-day icon"></i>
            <h2>Hoje</h2>
            <p>{diario.vendas} vendas</p>
            <p>R$ {diario.total.toFixed(2)}</p>
          </div>
          <div className="summary-card green">
            <i className="fas fa-calendar-week icon"></i>
            <h2>Semana</h2>
            <p>{semanal.vendas} vendas</p>
            <p>R$ {semanal.total.toFixed(2)}</p>
          </div>
          <div className="summary-card yellow">
            <i className="fas fa-calendar-alt icon"></i>
            <h2>Mês</h2>
            <p>{mensal.vendas} vendas</p>
            <p>R$ {mensal.total.toFixed(2)}</p>
          </div>
        </div>

        {/* Gráfico */}
        <div className="dashboard-section">
          <h2 className="section-title">📊 Vendas por Mês</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={vendasPorMes}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ddd" />
              <XAxis dataKey="mes" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Mais vendidos */}
        <div className="dashboard-section">
          <h2 className="section-title">🔥 Itens mais vendidos (último mês)</h2>
          <ul>
            {maisVendidos.map(([tipo, qtd], index) => (
              <li key={`${tipo}-${index}`}>
                {tipo}: {qtd} vendidos
              </li>
            ))}
          </ul>
        </div>

        {/* Cliente da semana */}
        <div className="dashboard-section">
          <h2 className="section-title">⭐ Cliente da semana</h2>
          {clienteDaSemana ? (
            <p>
              {clienteDaSemana.nome} - R$ {clienteDaSemana.total.toFixed(2)}
            </p>
          ) : (
            <p>Nenhum cliente ainda</p>
          )}
        </div>

        {/* Cliente do mês */}
        <div className="dashboard-section">
          <h2 className="section-title">🏆 Cliente do mês</h2>
          {clienteDoMes ? (
            <p>
              {clienteDoMes.nome} - R$ {clienteDoMes.total.toFixed(2)}
            </p>
          ) : (
            <p>Nenhum cliente ainda</p>
          )}
        </div>

        {/* Aniversariantes */}
        <div className="dashboard-section">
          <h2 className="section-title">🎂 Aniversariantes de hoje</h2>
          {aniversariantesHoje.length > 0 ? (
            <ul>
              {aniversariantesHoje.map((c, index) => (
                <li key={`${c.id || c.nome}-${index}`}>{c.nome}</li>
              ))}
            </ul>
          ) : (
            <p>Nenhum aniversariante hoje 🎂</p>
          )}
        </div>

        {/* Botão de logout */}
        <button onClick={logout} className="logout-button">
          Sair
        </button>
      </div>
    </div>
  );
}