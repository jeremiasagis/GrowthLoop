"use client";

/* ============================================================
   Puente sesión → loop.

   Una retro sin seguimiento se diluye. Después de una sesión
   "suelta" (abierta desde las tarjetas de situación, sin loop),
   esta tarjeta invita al facilitador a convertir lo que salió
   en una mejora con seguimiento. Es lo que mantiene viva la
   métrica norte (loops cerrados con señal movida) aunque la
   entrada sea por la retro.
   ============================================================ */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icon";
import { Button, Card } from "@/components/ui";
import type { Initiative, SessionLog, Team } from "@/lib/data";

/** Pasado este plazo ya no tiene sentido insistir con esa sesión. */
const WINDOW_DAYS = 21;
const DAY_MS = 86400000;
const dismissKey = (sessionId: string) => `gl_followup_${sessionId}`;

function wasDismissed(sessionId: string): boolean {
  try { return localStorage.getItem(dismissKey(sessionId)) === "1"; } catch { return false; }
}

/**
 * La última sesión del equipo, si fue suelta (sin loop), es reciente y
 * todavía no se creó ningún loop después de ella. Si no, null.
 */
export function pendingFollowUp(team: Team, inits: Initiative[], nowMs: number): SessionLog | null {
  const last = [...team.sessions].sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")))[0];
  if (!last || last.initiativeId || !last.createdAt) return null;
  const at = new Date(last.createdAt).getTime();
  if (Number.isNaN(at) || nowMs - at > WINDOW_DAYS * DAY_MS) return null;
  if (inits.some((i) => i.createdAt && new Date(i.createdAt).getTime() > at)) return null;
  return last;
}

/** Texto de partida para el loop que nace de una sesión. */
export function loopSeedFromSession(s: SessionLog): { description: string } {
  const out = (s.out ?? "").trim();
  return { description: `Surge de la sesión “${s.retro}” (${s.date}).${out ? ` ${out}` : ""}` };
}

export function SessionFollowUp({ team, inits, onCreateLoop }: { team: Team; inits: Initiative[]; onCreateLoop: (s: SessionLog) => void }) {
  const router = useRouter();
  const [now] = useState(() => Date.now());
  const [hidden, setHidden] = useState<string | null>(null);
  const s = pendingFollowUp(team, inits, now);
  if (!s || hidden === s.id || wasDismissed(s.id)) return null;

  const dismiss = () => {
    try { localStorage.setItem(dismissKey(s.id), "1"); } catch { /* sin localStorage: se oculta solo en esta visita */ }
    setHidden(s.id);
  };

  return (
    <Card pad={16} style={{ border: "1px solid color-mix(in srgb, var(--green) 35%, var(--line))", background: "color-mix(in srgb, var(--green) 5%, var(--card))" }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <span style={{ width: 36, height: 36, borderRadius: "var(--r-md)", background: "var(--green-soft)", color: "var(--green)", display: "grid", placeItems: "center", flex: "none" }}>
          <Icon name="Sprout" size={18} />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="eyebrow" style={{ color: "var(--green)" }}>De la última sesión</div>
          <div style={{ fontWeight: 700, fontSize: "var(--t-md)", marginTop: 3 }}>
            {s.retro} <span className="muted num" style={{ fontWeight: 500, fontSize: "var(--t-sm)" }}>· {s.date}</span>
          </div>
          {s.out && <p style={{ fontSize: "var(--t-sm)", marginTop: 4, color: "var(--ink-1)" }}>“{s.out}”</p>}
          <p className="muted" style={{ fontSize: "var(--t-sm)", marginTop: 6, lineHeight: 1.5 }}>
            ¿Salió algo que vale sostener en el tiempo? Convertilo en un loop: le ponen una señal y en unas semanas saben si de verdad mejoró.
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
            <Button size="sm" icon="RefreshCw" onClick={() => onCreateLoop(s)}>Convertir en loop</Button>
            <Button size="sm" variant="secondary" icon="Flag" onClick={() => router.push(`/equipos/${team.id}/desafios`)}>Ver desafíos</Button>
            <Button size="sm" variant="ghost" onClick={dismiss}>Ahora no</Button>
          </div>
        </div>
        <button onClick={dismiss} aria-label="Ocultar" title="Ocultar" style={{ color: "var(--ink-3)", flex: "none" }}><Icon name="X" size={16} /></button>
      </div>
    </Card>
  );
}
