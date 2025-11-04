import React, { useMemo, useState } from "react";
import { useAppContext } from "../context/AppContext";
import HoverPreview from "./HoverPreview";

export default function SaleForm() {
  const { customers = [], products = [], addSale, updateProduct, deleteProduct } = useAppContext();

  // 🔎 Cliente
  const [clienteId, setClienteId] = useState("");
  const [clienteQuery, setClienteQuery] = useState("");
  const [showSugestoes, setShowSugestoes] = useState(false);

  // Produtos / pagamento
  const [produtoIds, setProdutoIds] = useState([]);
  const [formaPagamento, setFormaPagamento] = useState("");
  const [filtroProduto, setFiltroProduto] = useState("");

  const produtosDisponiveis = products || [];

  const valorTotal = produtosDisponiveis
    .filter((p) => produtoIds.includes(p.id))
    .reduce((sum, p) => sum + (p.preco || 0), 0);

  function handleCheckboxChange(id) {
    setProdutoIds((prev) => (prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]));
  }

  // lista para sugestões – só por NOME
  const clientesFiltrados = useMemo(() => {
    const q = (clienteQuery || "").toLowerCase();
    if (!q) return customers; // ao focar, mostra todos
    return customers.filter((c) => (c.nome || "").toLowerCase().includes(q));
  }, [customers, clienteQuery]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!clienteId || produtoIds.length === 0 || !formaPagamento) {
      alert("Preencha todos os campos!");
      return;
    }

    const produtosVendidos = products.filter((p) => produtoIds.includes(p.id));

    const novaVenda = {
      clienteId,
      produtos: produtosVendidos,
      formaPagamento,
      data: new Date().toISOString(),
      valorTotal,
    };

    await addSale(novaVenda);

    // atualizar estoque (decrementa quantidade ou deleta se zerar)
    for (let id of produtoIds) {
      const produto = products.find((p) => p.id === id);
      if (produto) {
        if ((produto.quantidade || 1) > 1) {
          await updateProduct(id, { quantidade: (produto.quantidade || 1) - 1 });
        } else {
          await deleteProduct(id);
        }
      }
    }

    // reset
    setClienteId("");
    setClienteQuery("");
    setShowSugestoes(false);
    setProdutoIds([]);
    setFormaPagamento("");
    setFiltroProduto("");
  }

  const produtosFiltrados = produtosDisponiveis.filter((p) =>
    `${p.tipo} ${p.marca} ${p.tamanho} ${p.cor} ${p.codigo || ""}`.toLowerCase().includes(filtroProduto.toLowerCase())
  );

  // ─────────────────────────────
  // Preview da imagem ao passar o mouse
  // ─────────────────────────────
  const [hover, setHover] = useState({ open: false, x: 0, y: 0, src: "", alt: "" });

  // tenta achar o campo da imagem (mantém compatibilidade com vários nomes)
  function getImg(p) {
    return p.imageUrl || p.foto || p.photo || p.imagem || p.url || "";
  }

  function onItemEnter(e, p) {
    const src = getImg(p);
    if (!src) return; // se não tiver imagem, não abre preview
    setHover({ open: true, x: e.clientX, y: e.clientY, src, alt: `${p.tipo || ""} ${p.marca || ""}`.trim() });
  }
  function onItemMove(e) {
    setHover((h) => (h.open ? { ...h, x: e.clientX, y: e.clientY } : h));
  }
  function onItemLeave() {
    setHover((h) => ({ ...h, open: false }));
  }

  return (
    <div style={{ marginBottom: "30px" }}>
      <h2>Registrar Venda</h2>
      <form onSubmit={handleSubmit}>
        {/* 🔎 Autocomplete de clientes (somente por nome) */}
        <div className="cliente-autocomplete">
          <input
            type="text"
            placeholder="Pesquisar cliente por nome"
            value={clienteQuery}
            onChange={(e) => {
              setClienteQuery(e.target.value);
              setClienteId(""); // limpa seleção se texto muda
            }}
            onFocus={() => setShowSugestoes(true)} // nomes só aparecem ao clicar
            onBlur={() => setTimeout(() => setShowSugestoes(false), 120)} // fecha após sair
          />

          {showSugestoes && clientesFiltrados.length > 0 && (
            <ul className="cliente-suggestions" onMouseDown={(e) => e.preventDefault()}>
              {clientesFiltrados.slice(0, 15).map((c) => (
                <li
                  key={c.id}
                  className="cliente-suggestion"
                  onClick={() => {
                    setClienteId(c.id);
                    setClienteQuery(c.nome || "");
                    setShowSugestoes(false);
                  }}
                  title={c.nome}
                >
                  {c.nome}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <p>
            <strong>Produtos disponíveis:</strong>
          </p>
          {produtosDisponiveis.length === 0 ? (
            <p>Sem produtos disponíveis.</p>
          ) : (
            <div className="lista-produtos">
              <input
                type="text"
                placeholder="Pesquisar produto..."
                value={filtroProduto}
                onChange={(e) => setFiltroProduto(e.target.value)}
                className="input-pesquisa"
              />

              {produtosFiltrados.map((p) => (
                <label
                  key={p.id}
                  className="nomeproduto"
                  onMouseEnter={(e) => onItemEnter(e, p)}
                  onMouseMove={onItemMove}
                  onMouseLeave={onItemLeave}
                >
                  <span className="produto-text">
                    {p.codigo} | {p.tipo} - {p.marca} - {p.tamanho} - {p.cor} - R$ {(p.preco || 0).toFixed(2)}
                  </span>
                  <input
                    type="checkbox"
                    className="produto-checkbox"
                    checked={produtoIds.includes(p.id)}
                    onChange={() => handleCheckboxChange(p.id)}
                  />
                </label>
              ))}

              {produtosFiltrados.length === 0 && <p>Nenhum produto encontrado.</p>}
            </div>
          )}
        </div>

        <select value={formaPagamento} onChange={(e) => setFormaPagamento(e.target.value)} className="formapagamento">
          <option value="">Forma de pagamento</option>
          <option value="Dinheiro">Dinheiro</option>
          <option value="Cartão">Cartão</option>
          <option value="PIX">PIX</option>
        </select>

        <p>
          <strong>Total:</strong> R$ {valorTotal.toFixed(2)}
        </p>

        <button className="confirmarvenda" type="submit" disabled={produtoIds.length === 0 || !clienteId || !formaPagamento}>
          Confirmar Venda
        </button>
      </form>

      {/* Preview da imagem */}
      <HoverPreview open={hover.open} x={hover.x} y={hover.y} src={hover.src} alt={hover.alt} />
    </div>
  );
}
