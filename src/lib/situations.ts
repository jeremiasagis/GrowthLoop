/* ============================================================
   Situaciones de equipo → dinámica recomendada.

   El facilitador no piensa en "etapas del ciclo": piensa en la
   conversación que el equipo necesita hoy. Cada situación nombra
   esa conversación y propone una retro (más alternativas), así
   se entra por la necesidad y no por el catálogo.

   Solo se listan retros que funcionan sueltas, sin un loop
   previo: las que dependen de una variable/causa/prueba ya
   definida se abren desde el loop.
   ============================================================ */

import { retroById, retroInPlan, type RetroDefinition } from "@/lib/retros/registry";
import { isRetroActive } from "@/lib/retro-status";

export interface Situation {
  key: string;
  /** Cómo lo diría el equipo. */
  title: string;
  /** Cuándo conviene. */
  when: string;
  /** Qué se llevan al terminar. */
  outcome: string;
  icon: string;
  color: string;
  /** Retros por orden de preferencia: la primera disponible es la recomendada. */
  retros: string[];
  /** Sube la confianza sin exponer a nadie: se destaca cuando el clima está bajo. */
  buildsTrust?: boolean;
}

export const SITUATIONS: Situation[] = [
  {
    key: "pulso",
    title: "¿Cómo estamos?",
    when: "Antes de decidir nada: poner en común qué funciona, qué pesa y cómo viene el equipo.",
    outcome: "Una foto compartida del momento del equipo.",
    icon: "HeartPulse",
    color: "var(--st-explore)",
    retros: ["exploration-where-are-we", "exploration-mad-sad-glad", "exploration-sailboat", "exploration-team-radar", "exploration-one-word"],
  },
  {
    key: "traba",
    title: "Algo nos traba",
    when: "Hay un problema que se repite y siempre terminamos discutiendo el síntoma.",
    outcome: "La causa de fondo, con nombre y apellido.",
    icon: "GitBranch",
    color: "var(--st-focus)",
    retros: ["focus-why-is-it-happening", "focus-where-is-the-block", "focus-fishbone", "follow-what-is-blocking-us", "exploration-circles-soup"],
  },
  {
    key: "ideas",
    title: "Necesitamos ideas",
    when: "Sabemos qué queremos mejorar, pero no cómo. Abrir opciones antes de elegir.",
    outcome: "Opciones concretas y una primera prueba para hacer.",
    icon: "Lightbulb",
    color: "var(--st-proof)",
    retros: ["ideation-how-might-we", "ideation-start-stop-continue", "ideation-daki", "follow-starfish"],
  },
  {
    key: "decidir",
    title: "Hay que decidir",
    when: "Muchos frentes abiertos y poca energía: elegir entre todos dónde poner el foco.",
    outcome: "Un orden de prioridades acordado por el equipo.",
    icon: "ListOrdered",
    color: "#F59E0B",
    retros: ["focus-impact-effort", "ideation-which-do-we-choose", "focus-impact-frequency", "objectives-tensions"],
  },
  {
    key: "cerrar",
    title: "Cerrar y reconocer",
    when: "Terminó un proyecto, un sprint o un trimestre: mirar atrás y agradecerse.",
    outcome: "Aprendizajes claros y reconocimiento entre pares.",
    icon: "Award",
    color: "var(--st-learn)",
    retros: ["learn-4ls", "learn-kudos", "exploration-timeline", "learn-letter-to-future-self"],
    buildsTrust: true,
  },
  {
    key: "alinear",
    title: "Hablar lo pendiente",
    when: "Hay ruido, malentendidos o temas que nadie termina de poner sobre la mesa.",
    outcome: "Los temas importantes conversados y acuerdos para seguir.",
    icon: "MessagesSquare",
    color: "var(--violet)",
    retros: ["ideation-lean-coffee", "exploration-why-we-exist", "exploration-relationships", "objectives-tensions"],
  },
];

export interface ResolvedSituation {
  situation: Situation;
  /** Recomendada: la primera disponible en el plan y activa en el catálogo. */
  primary?: RetroDefinition;
  /** El resto de las disponibles, en orden. */
  others: RetroDefinition[];
  /** Hay dinámicas para esta situación, pero ninguna entra en el plan actual. */
  lockedByPlan: boolean;
}

/**
 * Resuelve qué retros ofrece una situación para este equipo.
 * - `plan`: plan de la organización (el gratuito solo trae el set inicial).
 * - `status`: retros archivadas por el superadmin.
 * - `avoidSensitive`: con la confianza baja no se proponen dinámicas sensibles.
 */
export function resolveSituation(
  situation: Situation,
  opts: { plan?: string; status: Record<string, boolean>; avoidSensitive?: boolean },
): ResolvedSituation {
  const defs = situation.retros
    .map((id) => retroById(id))
    .filter((r): r is RetroDefinition => !!r && r.implemented && isRetroActive(opts.status, r.id))
    .filter((r) => !(opts.avoidSensitive && r.sensitive));
  const allowed = defs.filter((r) => retroInPlan(r.id, opts.plan));
  return {
    situation,
    primary: allowed[0],
    others: allowed.slice(1),
    lockedByPlan: allowed.length === 0 && defs.length > 0,
  };
}
