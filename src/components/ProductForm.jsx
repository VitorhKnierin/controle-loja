import React, { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";

// gera um código aleatório legível (sem 0/O/I/1)
function randomCode(len = 6) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < len; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

// ✅ Normaliza QUALQUER imagem (WEBP/HEIC/sem type) para JPEG antes do upload
async function normalizeImageFile(file, maxW = 1200, quality = 0.85) {
  // Se já for jpeg/png com type válido, apenas limita largura se necessário
  const isOk = ["image/jpeg", "image/png"].includes(file.type);
  const readAsDataURL = (f) =>
    new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.onerror = rej;
      r.readAsDataURL(f);
    });

  const dataURL = isOk ? await readAsDataURL(file) : await readAsDataURL(file);

  const img = await new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = dataURL;
  });

  // redimensiona para não estourar
  let { width, height } = img;
  if (width > maxW) {
    const scale = maxW / width;
    width = maxW;
    height = Math.round(height * scale);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, width, height);

  const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", quality));
  // nome seguro .jpg e type correto
  const safeName = (file.name ? file.name.replace(/\.\w+$/, "") : "img") + ".jpg";
  return new File([blob], safeName, { type: "image/jpeg" });
}

export default function ProductForm() {
  const { addProduct, products } = useAppContext();

  const [tipo, setTipo] = useState("");
  const [marca, setMarca] = useState("");
  const [cor, setCor] = useState("");
  const [tamanho, setTamanho] = useState("");
  const [preco, setPreco] = useState("");

  const [file, setFile] = useState(null);      // imagem obrigatória
  const [preview, setPreview] = useState("");  // pré-visualização
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function generateUniqueCode() {
    const existing = new Set((products || []).map((p) => String(p.codigo || "").toUpperCase()));
    let code = randomCode(6);
    let tries = 0;
    while (existing.has(code) && tries < 10) {
      code = randomCode(6);
      tries++;
    }
    if (existing.has(code)) code = String(Date.now()).slice(-6);
    return code;
  }

  async function uploadToCloudinary(fileObj) {
    const cloud = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "dbxjwbrgz").trim();
    const preset = (import.meta.env.VITE_CLOUDINARY_PRESET || "produtos_preset").trim();
    if (!cloud || !preset) throw new Error("Cloudinary não configurado. Defina VITE_CLOUDINARY_CLOUD_NAME e VITE_CLOUDINARY_PRESET no .env");

    const form = new FormData();
    form.append("file", fileObj);
    form.append("upload_preset", preset);

    // ✅ endpoint correto para imagens
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body: form });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || "Falha no upload da imagem");
    return data.secure_url;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!tipo.trim() || !marca.trim()) { setError("Preencha ao menos Tipo e Marca."); return; }
    const precoNum = parseFloat(String(preco).replace(",", "."));
    if (!Number.isFinite(precoNum) || precoNum <= 0) { setError("Preço inválido."); return; }
    if (!file) { setError("A imagem do produto é obrigatória."); return; }

    try {
      setUploading(true);

      // ✅ normaliza para JPEG (resolve imagens do WhatsApp)
      const fileToSend = await normalizeImageFile(file, 1200, 0.85);
      const imageUrl = await uploadToCloudinary(fileToSend);

      const novoProduto = {
        tipo: tipo.trim(),
        marca: marca.trim(),
        cor: cor.trim() || undefined,
        tamanho: tamanho.trim() || undefined,
        preco: Number(precoNum.toFixed(2)),
        quantidade: 1,
        codigo: generateUniqueCode(),
        imageUrl,
      };

      await addProduct(novoProduto);

      setTipo(""); setMarca(""); setCor(""); setTamanho(""); setPreco("");
      setFile(null); setPreview("");
    } catch (err) {
      console.error(err);
      setError(err.message || "Não foi possível salvar o produto.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div style={{ marginBottom: 24 }}>
      <h2>Cadastrar Produto</h2>

      {error && (
        <div style={{ background: "#512", color: "#fff", padding: "8px 12px", borderRadius: 8, marginBottom: 12 }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="products-form">
        <div className="form-row">
          <input type="text" placeholder="Tipo* (ex.: Camiseta, Tênis)" value={tipo} onChange={(e) => setTipo(e.target.value)} required />
          <input type="text" placeholder="Marca*" value={marca} onChange={(e) => setMarca(e.target.value)} required />
        </div>

        <div className="form-row">
          <input type="text" placeholder="Cor" value={cor} onChange={(e) => setCor(e.target.value)} />
          <input type="text" placeholder="Tamanho" value={tamanho} onChange={(e) => setTamanho(e.target.value)} />
          <input type="number" step="0.01" placeholder="Preço* (ex.: 99.90)" value={preco} onChange={(e) => setPreco(e.target.value)} required />
        </div>

        <div className="form-row">
          <label style={{ display: "block" }}>
            Imagem do produto*:
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              required
            />
          </label>
        </div>

        {preview && (
          <div style={{ margin: "10px 0" }}>
            {/* ✅ preview direto do objectURL (não aplicar transform de Cloudinary aqui) */}
            <img src={preview} alt="Pré-visualização" style={{ maxWidth: 160, borderRadius: 8 }} />
          </div>
        )}

        <button type="submit" className="btn btn-primary btn--xl" disabled={uploading}>
          {uploading ? "Enviando imagem…" : "Adicionar Produto"}
        </button>
      </form>
    </div>
  );
}
