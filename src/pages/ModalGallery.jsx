import React, { useEffect } from "react";

export default function ModalGallery({ image, onClose, onPrev, onNext }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose?.();
      if (e.key === "ArrowLeft" && onPrev) onPrev();
      if (e.key === "ArrowRight" && onNext) onNext();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onPrev, onNext]);

  if (!image) return null;

  const overlay = {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.85)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  };
  const imgStyle = {
    maxWidth: "90vw",
    maxHeight: "85vh",
    borderRadius: 8,
    boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
  };
  const closeBtn = {
    position: "fixed",
    top: 16,
    right: 20,
    fontSize: 26,
    color: "#fff",
    background: "transparent",
    border: "none",
    cursor: "pointer",
  };
  const arrowBase = {
    position: "fixed",
    top: "50%",
    transform: "translateY(-50%)",
    fontSize: 36,
    color: "#fff",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    padding: "8px 12px",
    opacity: 0.9,
  };

  return (
    <div style={overlay} onClick={onClose}>
      <button style={closeBtn} onClick={onClose} aria-label="Fechar">✕</button>

      {onPrev && (
        <button
          style={{ ...arrowBase, left: 20 }}
          onClick={(e) => { e.stopPropagation(); onPrev(); }}
          aria-label="Anterior"
        >
          ‹
        </button>
      )}

      <img
        src={image}
        alt="visualização"
        style={imgStyle}
        onClick={(e) => e.stopPropagation()}
      />

      {onNext && (
        <button
          style={{ ...arrowBase, right: 20 }}
          onClick={(e) => { e.stopPropagation(); onNext(); }}
          aria-label="Próxima"
        >
          ›
        </button>
      )}
    </div>
  );
}