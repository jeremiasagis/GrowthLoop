"use client";

/* ============================================================
   "¿Qué necesitan hoy?" — la entrada del facilitador.

   En vez de elegir una retro de un catálogo (o de tener que
   crear un loop antes de poder reunir al equipo), el facilitador
   elige la conversación que el equipo necesita. Cada tarjeta
   propone una dinámica y deja a mano las alternativas.
   ============================================================ */

import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { SessionLauncher } from "@/components/SessionLauncher";
import { getOrg } from "@/lib/repository";
import { planOf, type Team } from "@/lib/data";
import { getRetroStatus } from "@/lib/retro-status";
import { SITUATIONS, resolveSituation } from "@/lib/situations";
import type { RetroDefinition } from "@/lib/retros/registry";

export function SituationCards({ team, lowSafety = false }: { team: Team; lowSafety?: boolean }) {
  const plan = planOf(getOrg(team.orgId)?.plan);
  const [status, setStatus] = useState<Record<string, boolean>>({});
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [launch, setLaunch] = useState<RetroDefinition | null>(null);

  useEffect(() => {
    let active = true;
    getRetroStatus().then((s) => { if (active) setStatus(s); }).catch(() => { /* sin estado: todas activas */ });
    return () => { active = false; };
  }, []);

  const items = useMemo(
    () => SITUATIONS.map((s) => resolveSituation(s, { plan, status, avoidSensitive: lowSafety })),
    [plan, status, lowSafety],
  );

  return (
    <section aria-labelledby="situaciones-titulo">
      <div style={{ marginBottom: 12 }}>
        <h2 id="situaciones-titulo" style={{ fontSize: "var(--t-lg)", fontWeight: 800, letterSpacing: "-0.02em" }}>¿Qué necesitan hoy?</h2>
        <p className="muted" style={{ fontSize: "var(--t-sm)", marginTop: 2 }}>
          Elegí la conversación que el equipo necesita. Te proponemos la dinámica y te guiamos paso a paso en la sala.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(236px, 1fr))", gap: 12, alignItems: "start" }}>
        {items.map(({ situation: s, primary, others, lockedByPlan }) => {
          const open = openKey === s.key;
          const on = hover === s.key && !!primary;
          const trust = lowSafety && !!s.buildsTrust && !!primary;
          return (
            <div key={s.key}
              style={{
                display: "flex", flexDirection: "column", background: "var(--card)", borderRadius: "var(--r-lg)", overflow: "hidden",
                border: `1px solid ${on || trust ? `color-mix(in srgb, ${s.color} 55%, var(--line))` : "var(--line)"}`,
                boxShadow: on ? "var(--sh-md)" : "none", transform: on ? "translateY(-2px)" : "none",
                transition: "all .2s var(--ease)", opacity: primary ? 1 : 0.6,
              }}>
              <button
                onClick={() => primary && setLaunch(primary)} disabled={!primary}
                onMouseEnter={() => setHover(s.key)} onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(s.key)} onBlur={() => setHover(null)}
                aria-label={primary ? `${s.title}: abrir ${primary.name}, ${primary.duration} minutos` : s.title}
                style={{ display: "flex", flexDirection: "column", gap: 10, padding: "16px 16px 14px", textAlign: "left", width: "100%", cursor: primary ? "pointer" : "not-allowed" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, width: "100%" }}>
                  <span style={{ width: 36, height: 36, borderRadius: "var(--r-md)", background: `color-mix(in srgb, ${s.color} 16%, transparent)`, color: s.color, display: "grid", placeItems: "center", flex: "none" }}>
                    <Icon name={s.icon} size={18} />
                  </span>
                  <span style={{ fontWeight: 800, fontSize: "var(--t-md)", letterSpacing: "-0.01em", flex: 1, minWidth: 0 }}>{s.title}</span>
                </div>
                <span className="muted" style={{ fontSize: "var(--t-sm)", lineHeight: 1.45 }}>{s.when}</span>
                {trust && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5, alignSelf: "flex-start", fontSize: "var(--t-xs)", fontWeight: 700, color: "var(--warning)", background: "var(--warning-bg)", borderRadius: "var(--r-full)", padding: "3px 9px" }}>
                    <Icon name="ShieldCheck" size={12} /> Buen punto de partida con la confianza baja
                  </span>
                )}
                <span style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", marginTop: 2, paddingTop: 10, borderTop: "1px solid var(--line)", fontSize: "var(--t-sm)" }}>
                  {primary ? (
                    <>
                      <Icon name="Play" size={13} style={{ color: s.color, flexShrink: 0 }} />
                      <span style={{ fontWeight: 700, flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{primary.name}</span>
                      <span className="muted num" style={{ fontSize: "var(--t-xs)", flexShrink: 0 }}>{primary.duration} min</span>
                    </>
                  ) : (
                    <>
                      <Icon name="Lock" size={13} style={{ color: "var(--ink-3)", flexShrink: 0 }} />
                      <span className="muted" style={{ fontSize: "var(--t-xs)" }}>{lockedByPlan ? "Disponible en los planes pagos" : "Sin dinámicas activas por ahora"}</span>
                    </>
                  )}
                </span>
              </button>

              {others.length > 0 && (
                <div style={{ borderTop: "1px solid var(--line)", background: "var(--card-2)" }}>
                  <button onClick={() => setOpenKey(open ? null : s.key)} aria-expanded={open}
                    style={{ display: "flex", alignItems: "center", gap: 6, width: "100%", padding: "8px 16px", fontSize: "var(--t-xs)", fontWeight: 600, color: "var(--ink-2)", textAlign: "left" }}>
                    <span style={{ flex: 1 }}>{open ? "Ocultar otras dinámicas" : `Otras dinámicas (${others.length})`}</span>
                    <Icon name={open ? "ChevronUp" : "ChevronDown"} size={14} />
                  </button>
                  {open && (
                    <div style={{ display: "flex", flexDirection: "column", padding: "0 8px 8px" }}>
                      {others.map((r) => (
                        <button key={r.id} onClick={() => setLaunch(r)} title={r.description}
                          style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px", borderRadius: "var(--r-sm)", textAlign: "left", fontSize: "var(--t-sm)" }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = "var(--card)"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}>
                          <span style={{ flex: 1, minWidth: 0, fontWeight: 600 }}>{r.name}</span>
                          {r.sensitive && <Icon name="ShieldAlert" size={13} style={{ color: "var(--warning)", flexShrink: 0 }} />}
                          <span className="muted num" style={{ fontSize: "var(--t-xs)", flexShrink: 0 }}>{r.duration} min</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {launch && <SessionLauncher team={team} initialRetro={launch} onClose={() => setLaunch(null)} />}
    </section>
  );
}
