import React from "react";

export default function AvatarViewer({ src, alt = "avatar", open, onClose }) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.85)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        cursor: "zoom-out",
      }}
    >
      <img
        src={src}
        alt={alt}
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: "95%",
          maxHeight: "95%",
          borderRadius: 12,
          boxShadow: "0 10px 40px rgba(0,0,0,0.6)",
          cursor: "auto",
        }}
      />
    </div>
  );
}
