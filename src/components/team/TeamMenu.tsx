"use client";

/* Menú "⋯" del equipo: agrupa las acciones poco frecuentes
   (contrato, reporte, eliminar) para que no compitan con el
   trabajo del día. */

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";

export interface TeamMenuItem {
  label: string;
  icon: string;
  onClick: () => void;
  danger?: boolean;
}

export function TeamMenu({ items, label = "Más opciones del equipo" }: { items: TeamMenuItem[]; label?: string }) {
  const [open, setOpen] = useState(false);
  const [align, setAlign] = useState<"left" | "right">("right");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const toggle = () => {
    // Si el botón quedó cerca del borde izquierdo (pantallas chicas), el menú abre hacia la derecha.
    const rect = ref.current?.getBoundingClientRect();
    if (rect) setAlign(rect.right < 250 ? "left" : "right");
    setOpen((o) => !o);
  };

  if (!items.length) return null;

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button onClick={toggle} aria-haspopup="menu" aria-expanded={open} aria-label={label} title={label}
        style={{ display: "inline-grid", placeItems: "center", width: 34, height: 31, borderRadius: "var(--r-md)", background: open ? "var(--card-2)" : "var(--card)", border: "1px solid var(--line-2)", color: "var(--ink-1)" }}>
        <Icon name="Ellipsis" size={16} />
      </button>
      {open && (
        <div role="menu"
          style={{ position: "absolute", top: "calc(100% + 6px)", [align]: 0, zIndex: 40, minWidth: 220, background: "var(--bg-2)", border: "1px solid var(--line-2)", borderRadius: "var(--r-md)", padding: 6, boxShadow: "0 14px 34px rgba(0,0,0,.4)", animation: "pop-in .18s var(--spring)" }}>
          {items.map((it, i) => (
            <div key={it.label}>
              {it.danger && i > 0 && <div style={{ height: 1, background: "var(--line)", margin: "6px 4px" }} />}
              <button role="menuitem" onClick={() => { setOpen(false); it.onClick(); }}
                style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 10px", borderRadius: "var(--r-sm)", textAlign: "left", fontSize: "var(--t-sm)", fontWeight: 600, color: it.danger ? "var(--risk)" : "var(--ink-0)" }}
                onMouseEnter={(e) => { e.currentTarget.style.background = it.danger ? "var(--risk-bg)" : "var(--card-2)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}>
                <Icon name={it.icon} size={15} style={{ color: it.danger ? "var(--risk)" : "var(--ink-2)" }} />
                {it.label}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
