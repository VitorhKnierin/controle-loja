import { createPortal } from "react-dom";

function cldThumb(url, w = 260, h = 260) {
  if (!url) return "";
  // usa transformações do Cloudinary para miniatura rápida
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${w},h_${h},c_fill/`);
}

export default function HoverPreview({ open, x, y, src, alt }) {
  if (!open || !src) return null;

  const box = {
    position: "fixed",
    top: y + 12,
    left: x + 12,
    zIndex: 9999,
    pointerEvents: "none",
    background: "rgba(0,0,0,0.78)",
    padding: 8,
    borderRadius: 12,
    boxShadow: "0 10px 30px rgba(0,0,0,0.45)",
    backdropFilter: "blur(2px)",
  };

  const img = {
    display: "block",
    width: 200,
    height: 200,
    objectFit: "cover",
    borderRadius: 10,
  };

  return createPortal(
    <div style={box} aria-hidden>
      <img src={cldThumb(src)} alt={alt || "Prévia do produto"} style={img} />
    </div>,
    document.body
  );
}
