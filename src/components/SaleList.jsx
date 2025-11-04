import React, { useState, useMemo, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function SaleList() {
  const { sales, customers, products } = useAppContext();

  const [mesesFiltro, setMesesFiltro] = useState('');
  const [clienteFiltro, setClienteFiltro] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState('');
  const [marcaFiltro, setMarcaFiltro] = useState('');
  const [corFiltro, setCorFiltro] = useState('');
  const [tamanhoFiltro, setTamanhoFiltro] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');

  const listaRef = useRef();

  // sempre define os hooks primeiro
  const getValoresUnicos = (campo) => {
    const setValores = new Set();
    (products || []).forEach(p => { if (p && p[campo]) setValores.add(p[campo]); });
    (sales || []).forEach(venda => { (venda.produtos || []).forEach(p => { if (p && p[campo]) setValores.add(p[campo]); }); });
    return Array.from(setValores).sort();
  };

  const tiposDisponiveis = useMemo(() => getValoresUnicos('tipo'), [products, sales]);
  const marcasDisponiveis = useMemo(() => getValoresUnicos('marca'), [products, sales]);
  const coresDisponiveis = useMemo(() => getValoresUnicos('cor'), [products, sales]);
  const tamanhosDisponiveis = useMemo(() => getValoresUnicos('tamanho'), [products, sales]);

  // só depois valida dados
  if (!Array.isArray(sales) || !Array.isArray(customers)) {
    return <p>Carregando dados...</p>;
  }

  if (sales.length === 0) {
    return (
      <div>
        <h2>Histórico de Vendas</h2>
        <p>Nenhuma venda registrada.</p>
      </div>
    );
  }

  const vendasFiltradas = sales
    .filter(venda => {
      const dataVenda = venda.data ? new Date(venda.data) : null;
      if (mesesFiltro) {
        const dataLimite = new Date();
        dataLimite.setMonth(dataLimite.getMonth() - parseInt(mesesFiltro));
        if (dataVenda && dataVenda < dataLimite) return false;
      }
      if (clienteFiltro && venda.clienteId !== clienteFiltro) return false;
      if (tipoFiltro && !(venda.produtos || []).some(p => p.tipo === tipoFiltro)) return false;
      if (marcaFiltro && !(venda.produtos || []).some(p => p.marca === marcaFiltro)) return false;
      if (corFiltro && !(venda.produtos || []).some(p => p.cor === corFiltro)) return false;
      if (tamanhoFiltro && !(venda.produtos || []).some(p => p.tamanho === tamanhoFiltro)) return false;
      if (dataInicio && dataVenda && dataVenda < new Date(dataInicio)) return false;
      if (dataFim && dataVenda && dataVenda > new Date(dataFim)) return false;
      return true;
    })
    .sort((a, b) => new Date(b.data) - new Date(a.data));

  const totalFiltrado = vendasFiltradas.reduce((acc, venda) => acc + (venda.valorTotal || 0), 0);

  const gerarPDF = async () => {
    const elemento = listaRef.current;
    const canvas = await html2canvas(elemento, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');

    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`relatorio_vendas_${new Date().toLocaleDateString()}.pdf`);
  };

  return (
    <div>
      <h2>Histórico de Vendas</h2>

      <button onClick={gerarPDF} style={{ marginBottom: '15px' }}>
        Salvar/Imprimir PDF
      </button>

      {/* Filtros */}
      <div className="filtros-container">
        <select value={mesesFiltro} onChange={e => setMesesFiltro(e.target.value)}>
          <option value="">Todos os períodos</option>
          <option value="1">Último mês</option>
          <option value="2">Últimos 2 meses</option>
          <option value="3">Últimos 3 meses</option>
        </select>

        <select value={clienteFiltro} onChange={e => setClienteFiltro(e.target.value)}>
          <option value="">Todos os clientes</option>
          {customers.map(c => (
            <option key={c.id} value={c.id}>
              #{c.codigo} - {c.nome}
            </option>
          ))}
        </select>

        <select value={tipoFiltro} onChange={e => setTipoFiltro(e.target.value)}>
          <option value="">Todos os tipos</option>
          {tiposDisponiveis.map((tipo, index) => (
            <option key={index} value={tipo}>{tipo}</option>
          ))}
        </select>

        <select value={marcaFiltro} onChange={e => setMarcaFiltro(e.target.value)}>
          <option value="">Todas as marcas</option>
          {marcasDisponiveis.map((marca, index) => (
            <option key={index} value={marca}>{marca}</option>
          ))}
        </select>

        <select value={corFiltro} onChange={e => setCorFiltro(e.target.value)}>
          <option value="">Todas as cores</option>
          {coresDisponiveis.map((cor, index) => (
            <option key={index} value={cor}>{cor}</option>
          ))}
        </select>

        <select value={tamanhoFiltro} onChange={e => setTamanhoFiltro(e.target.value)}>
          <option value="">Todos os tamanhos</option>
          {tamanhosDisponiveis.map((tamanho, index) => (
            <option key={index} value={tamanho}>{tamanho}</option>
          ))}
        </select>

        <input type="date" value={dataInicio} onChange={e => setDataInicio(e.target.value)} />
        <input type="date" value={dataFim} onChange={e => setDataFim(e.target.value)} />
      </div>

      {/* Lista de Vendas */}
      <div ref={listaRef} className="lista-vendas">
        {vendasFiltradas.map(venda => {
          const cliente = customers.find(c => c.id === venda.clienteId);
          return (
            <div key={venda.id} className="card-venda">
              <p><strong>Venda:</strong> #{venda.codigo || venda.id}</p>
              <p><strong>Data:</strong> {venda.data ? new Date(venda.data).toLocaleString("pt-BR") : "Sem data"}</p>
              <p><strong>Cliente:</strong> {cliente ? `#${cliente.codigo} - ${cliente.nome}` : 'Desconhecido'}</p>
              <p><strong>Forma de Pagamento:</strong> {venda.formaPagamento}</p>
              <p><strong>Valor Total:</strong> R$ {(venda.valorTotal || 0).toFixed(2)}</p>
              <p><strong>Produtos:</strong></p>
              <ul>
                {(venda.produtos || []).map((p, index) => (
                  <li key={p.id || index}>
                    {p.tipo || ""} - {p.modelo || ""} - {p.marca || ""} - {p.cor || ""} - {p.tamanho || ""} - R$ {(p.preco || 0).toFixed(2)}
                  </li>
                ))}
              </ul>
              <p>
                <small>
                  Criado em:{" "}
                  {venda.createdAt
                    ? new Date(venda.createdAt).toLocaleDateString("pt-BR")
                    : "Sem data"}
                </small>
              </p>
            </div>
          );
        })}

        <h3 className="total-filtrado">
          Total das vendas filtradas: R$ {totalFiltrado.toFixed(2)}
        </h3>
      </div>
    </div>
  );
}