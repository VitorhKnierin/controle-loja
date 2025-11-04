import React, { useEffect, useMemo, useRef, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { useReactToPrint } from "react-to-print";

// helper p/ gerar versões otimizadas das imagens (thumbs quadradas)
function cldThumb(url, transform = "f_auto,q_auto,w_300,h_300,c_fill") {
  return url.replace("/upload/", `/upload/${transform}/`);
}

export default function ProductList() {
  const { products, deleteProduct } = useAppContext();

  const [filtroTipo, setFiltroTipo] = useState("");
  const [filtroMarca, setFiltroMarca] = useState("");
  const [filtroCor, setFiltroCor] = useState("");
  const [filtroTamanho, setFiltroTamanho] = useState("");

  // 👇 controla o abre/fecha dos itens por tipo
  const [itensAbertos, setItensAbertos] = useState({});
  const toggleItens = (tipo) =>
    setItensAbertos((prev) => ({ ...prev, [tipo]: !prev[tipo] }));

  // impressão (vamos imprimir só a coluna de especificações)
  const printRef = useRef(null);
  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: "Estoque_Produtos",
    copyStyles: true,
  });

  function handleDelete(id) {
    if (window.confirm("Tem certeza que deseja excluir este produto?")) {
      deleteProduct(id);
    }
  }

  function handleExport(data) {
    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "produtos_filtrados.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  // ====== helpers p/ filtros dependentes ======
  const matches = (p, sel) =>
    (!sel.tipo || p.tipo === sel.tipo) &&
    (!sel.marca || p.marca === sel.marca) &&
    (!sel.cor || p.cor === sel.cor) &&
    (!sel.tamanho || p.tamanho === sel.tamanho);

  const filteredExcept = (exceptKey) => {
    const sel = {
      tipo: filtroTipo,
      marca: filtroMarca,
      cor: filtroCor,
      tamanho: filtroTamanho,
    };
    sel[exceptKey] = "";
    return products.filter((p) => matches(p, sel));
  };

  const tiposDisponiveis = useMemo(() => {
    const set = new Set(filteredExcept("tipo").map((p) => p.tipo).filter(Boolean));
    return Array.from(set).sort();
    // eslint-disable-next-line
  }, [products, filtroMarca, filtroCor, filtroTamanho]);

  const marcasDisponiveis = useMemo(() => {
    const set = new Set(filteredExcept("marca").map((p) => p.marca).filter(Boolean));
    return Array.from(set).sort();
    // eslint-disable-next-line
  }, [products, filtroTipo, filtroCor, filtroTamanho]);

  const coresDisponiveis = useMemo(() => {
    const set = new Set(filteredExcept("cor").map((p) => p.cor).filter(Boolean));
    return Array.from(set).sort();
    // eslint-disable-next-line
  }, [products, filtroTipo, filtroMarca, filtroTamanho]);

  const tamanhosDisponiveis = useMemo(() => {
    const set = new Set(filteredExcept("tamanho").map((p) => p.tamanho).filter(Boolean));
    return Array.from(set).sort();
    // eslint-disable-next-line
  }, [products, filtroTipo, filtroMarca, filtroCor]);

  useEffect(() => {
    if (filtroTipo && !tiposDisponiveis.includes(filtroTipo)) setFiltroTipo("");
  }, [tiposDisponiveis, filtroTipo]);

  useEffect(() => {
    if (filtroMarca && !marcasDisponiveis.includes(filtroMarca)) setFiltroMarca("");
  }, [marcasDisponiveis, filtroMarca]);

  useEffect(() => {
    if (filtroCor && !coresDisponiveis.includes(filtroCor)) setFiltroCor("");
  }, [coresDisponiveis, filtroCor]);

  useEffect(() => {
    if (filtroTamanho && !tamanhosDisponiveis.includes(filtroTamanho)) setFiltroTamanho("");
  }, [tamanhosDisponiveis, filtroTamanho]);

  // filtrados
  const produtosFiltrados = useMemo(
    () =>
      products.filter(
        (p) =>
          (!filtroTipo || p.tipo === filtroTipo) &&
          (!filtroMarca || p.marca === filtroMarca) &&
          (!filtroCor || p.cor === filtroCor) &&
          (!filtroTamanho || p.tamanho === filtroTamanho)
      ),
    [products, filtroTipo, filtroMarca, filtroCor, filtroTamanho]
  );

  const imagensFiltradas = useMemo(
    () => produtosFiltrados.filter((p) => !!p.imageUrl),
    [produtosFiltrados]
  );

  // lightbox
  const [viewerIndex, setViewerIndex] = useState(null);
  const openViewer = (idx) => setViewerIndex(idx);
  const closeViewer = () => setViewerIndex(null);
  const prevImg = () => setViewerIndex((i) => (i === null ? null : Math.max(0, i - 1)));
  const nextImg = () =>
    setViewerIndex((i) => (i === null ? null : Math.min(imagensFiltradas.length - 1, i + 1)));

  useEffect(() => {
    if (viewerIndex === null) return;
    const onKey = (e) => {
      if (e.key === "Escape") closeViewer();
      if (e.key === "ArrowLeft") prevImg();
      if (e.key === "ArrowRight") nextImg();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewerIndex, imagensFiltradas.length]);

  // agrupamento para especificações
  const agrupadoPorTipo = useMemo(() => {
    return produtosFiltrados.reduce((acc, p) => {
      const qtd = p.quantidade || 1;
      if (!acc[p.tipo]) {
        acc[p.tipo] = { total: 0, tamanhos: {}, cores: {}, itens: [] };
      }
      const node = acc[p.tipo];
      node.total += qtd;
      if (p.tamanho)
        node.tamanhos[p.tamanho] = (node.tamanhos[p.tamanho] || 0) + qtd;
      if (p.cor) node.cores[p.cor] = (node.cores[p.cor] || 0) + qtd;
      node.itens.push(p);
      return acc;
    }, {});
  }, [produtosFiltrados]);

  const totalGeral = useMemo(
    () => produtosFiltrados.reduce((sum, p) => sum + (p.quantidade || 1), 0),
    [produtosFiltrados]
  );

  return (
    <div>
      <h2 className="products-title">Estoque de Produtos</h2>

      {/* Filtros e ações */}
      <div className="no-print filters">
        <select value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)}>
          <option value="">Todos os Tipos</option>
          {tiposDisponiveis.map((tipo) => (
            <option key={tipo} value={tipo}>{tipo}</option>
          ))}
        </select>
        <select value={filtroMarca} onChange={(e) => setFiltroMarca(e.target.value)}>
          <option value="">Todas as Marcas</option>
          {marcasDisponiveis.map((marca) => (
            <option key={marca} value={marca}>{marca}</option>
          ))}
        </select>
        <select value={filtroCor} onChange={(e) => setFiltroCor(e.target.value)}>
          <option value="">Todas as Cores</option>
          {coresDisponiveis.map((cor) => (
            <option key={cor} value={cor}>{cor}</option>
          ))}
        </select>
        <select value={filtroTamanho} onChange={(e) => setFiltroTamanho(e.target.value)}>
          <option value="">Todos os Tamanhos</option>
          {tamanhosDisponiveis.map((tam) => (
            <option key={tam} value={tam}>{tam}</option>
          ))}
        </select>

        <div className="filters-actions">
          <button
            className="btn btn-secondary"
            onClick={() => {
              setFiltroTipo(""); setFiltroMarca(""); setFiltroCor(""); setFiltroTamanho("");
            }}
          >
            🔄 Limpar Filtros
          </button>
          <button className="btn btn-secondary" onClick={() => handleExport(produtosFiltrados)}>
            📤 Exportar JSON
          </button>
          <button className="btn btn-secondary" onClick={handlePrint}>
            🖨️ Imprimir
          </button>
        </div>
      </div>

      {/* DUAS COLUNAS: ESQ (especificações) | DIR (galeria) */}
      <div className="products-layout">
        {/* ESPECIFICAÇÕES */}
        <div className="specs-col" ref={printRef}>
          {Object.keys(agrupadoPorTipo).length === 0 ? (
            <p>Nenhum produto encontrado.</p>
          ) : (
            Object.entries(agrupadoPorTipo).map(([tipo, data]) => (
              <div
                key={tipo}
                style={{ marginBottom: 20, borderBottom: "1px solid #444", paddingBottom: 12 }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <h3 style={{ margin: 0 }}>Tipo: {tipo}</h3>
                  <button
                    type="button"
                    className="btn btn-secondary btn--sm no-print"
                    title={itensAbertos[tipo] ? "Ocultar itens cadastrados" : "Mostrar itens cadastrados"}
                    onClick={() => toggleItens(tipo)}
                    style={{ marginLeft: 6 }}
                  >
                    📦
                  </button>
                </div>
                <p><strong>Total em estoque (tipo):</strong> {data.total}</p>

                <div className="specs-grid">
                  {!!Object.keys(data.cores).length && (
                    <div>
                      <h4 style={{ margin: "6px 0" }}>Cores:</h4>
                      <ul>
                        {Object.entries(data.cores).map(([cor, qtd]) => (
                          <li key={cor}>{cor}: {qtd} un.</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {!!Object.keys(data.tamanhos).length && (
                    <div>
                      <h4 style={{ margin: "6px 0" }}>Tamanhos:</h4>
                      <ul>
                        {Object.entries(data.tamanhos).map(([tam, qtd]) => (
                          <li key={tam}>{tam}: {qtd} un.</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {itensAbertos[tipo] && (
                  <>
                    <h5 style={{ marginTop: 10 }}>Itens cadastrados:</h5>
                    <ul>
                      {data.itens.map((p) => (
                        <li key={p.id}>
                          <strong>#{p.codigo}</strong> — {p.marca}
                          {p.cor ? ` | cor: ${p.cor}` : ""}
                          {p.tamanho ? ` | tam: ${p.tamanho}` : ""} | R$ {Number(p.preco || 0).toFixed(2)} | qtd: {p.quantidade || 1}
                          <button
                            type="button"
                            onClick={() => handleDelete(p.id)}
                            className="btn btn-danger btn--sm no-print"
                            style={{ marginLeft: 8 }}
                          >
                            ❌
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            ))
          )}
          <p><strong>Total geral em estoque:</strong> {totalGeral} unidade(s)</p>
        </div>

        {/* GALERIA */}
        <div className="gallery-col no-print">
          <h3>Galeria (filtrados)</h3>
          {imagensFiltradas.length === 0 ? (
            <p>Nenhuma imagem para os filtros atuais.</p>
          ) : (
            <div className="gallery-grid">
              {imagensFiltradas.map((p, idx) => (
                <div
                  key={p.id}
                  className="gallery-tile"
                  title={`#${p.codigo} — ${p.tipo} ${p.marca}${p.tamanho ? " (" + p.tamanho + ")" : ""}`}
                >
                  <img
                    src={cldThumb(p.imageUrl)}
                    alt={`${p.tipo} ${p.marca}`}
                    className="gallery-img"
                    loading="lazy"
                    onClick={() => openViewer(idx)}
                  />
                  <div className="gallery-caption">
                    #{p.codigo} • {p.marca} {p.tamanho ? `• ${p.tamanho}` : ""}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Lightbox */}
      {viewerIndex !== null && imagensFiltradas[viewerIndex] && (
        <div className="lightbox" onClick={closeViewer}>
          <button className="lightbox-close" onClick={closeViewer} aria-label="Fechar">×</button>
          {viewerIndex > 0 && (
            <button
              className="lightbox-nav prev"
              onClick={(e) => { e.stopPropagation(); prevImg(); }}
              aria-label="Anterior"
            >
              ‹
            </button>
          )}
          <img
            src={cldThumb(imagensFiltradas[viewerIndex].imageUrl, "f_auto,q_auto,w_1200")}
            alt="Produto"
            onClick={(e) => e.stopPropagation()}
          />
          {viewerIndex < imagensFiltradas.length - 1 && (
            <button
              className="lightbox-nav next"
              onClick={(e) => { e.stopPropagation(); nextImg(); }}
              aria-label="Próxima"
            >
              ›
            </button>
          )}
        </div>
      )}
    </div>
  );
}
