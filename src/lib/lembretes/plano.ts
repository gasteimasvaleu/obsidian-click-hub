import { mysteryForDay, MYSTERY_SET_NAMES } from "@/lib/terco/data";

/** Reminders kept on the phone itself (no server, no Firebase). This file only decides what to send and when. */
export type LembreteId = "devocional" | "noite" | "terco" | "saudade";

export interface LembretesPrefs {
  devocional: { on: boolean; hora: string };
  noite: { on: boolean; hora: string };
  /** dias: 0 = domingo … 6 = sábado. */
  terco: { on: boolean; hora: string; dias: number[] };
  saudade: { on: boolean };
}

export interface Aviso {
  id: number;
  title: string;
  body: string;
  at: Date;
  rota: string;
}

export const PREFS_PADRAO: LembretesPrefs = {
  devocional: { on: false, hora: "07:00" },
  noite: { on: false, hora: "20:30" },
  terco: { on: false, hora: "18:00", dias: [0, 1, 2, 3, 4, 5, 6] },
  saudade: { on: true },
};

/** iPhones keep at most 64 waiting notices per app: 3 × 20 + 2 fits. Opening the app renews them. */
const POR_LEMBRETE = 20;
const BASE: Record<LembreteId, number> = { devocional: 1000, noite: 2000, terco: 3000, saudade: 4000 };
const SAUDADE_DIAS = [3, 10];
const SAUDADE_HORA = "10:00";

export const ehLembrete = (id: number) => Object.values(BASE).some((b) => id >= b && id < b + 100);

type Texto = { title: string; body: string };

const DEVOCIONAL: Texto[] = [
  { title: "Bom dia! ☀️", body: "O devocional de hoje já está esperando por vocês." },
  { title: "Comece o dia com Deus 🙏", body: "Uns minutinhos em família com o devocional de hoje." },
  { title: "Tem palavra nova hoje 📖", body: "Leia o devocional com as crianças antes de o dia começar." },
  { title: "Bom dia, família! 🌻", body: "Que tal um momento de fé logo cedo?" },
  { title: "Deus quer falar com vocês 💜", body: "Abra o devocional de hoje." },
];

const NOITE: Texto[] = [
  { title: "Hora de agradecer 🌙", body: "Que tal rezar com as crianças antes de dormir?" },
  { title: "Boa noite com Deus ✨", body: "Uma oração em família para terminar bem o dia." },
  { title: "Antes de dormir 🙏", body: "Pergunte às crianças: por que vamos agradecer hoje?" },
  { title: "Momento de paz 💤", body: "Escolham juntos uma oração da noite." },
];

const SAUDADE: Texto[] = [
  { title: "Sentimos sua falta! 💜", body: "Volte para um momentinho com Deus em família." },
  { title: "Tem um cantinho esperando por vocês 🕊️", body: "Um devocional, uma oração ou um quiz com as crianças?" },
];

const naHora = (dia: Date, hora: string): Date => {
  const [h, m] = hora.split(":").map(Number);
  return new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), h, m, 0, 0);
};
const maisDias = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** The same day always gets the same text, however often the plan is rebuilt. */
const doDia = (textos: Texto[], d: Date) =>
  textos[Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000) % textos.length];

function proximos(id: LembreteId, hora: string, agora: Date, rota: string, texto: (d: Date) => Texto, dias?: number[]): Aviso[] {
  const avisos: Aviso[] = [];
  // 7 × is enough even with one day a week.
  for (let n = 0; avisos.length < POR_LEMBRETE && n <= POR_LEMBRETE * 7; n++) {
    const at = naHora(maisDias(agora, n), hora);
    if (at.getTime() < agora.getTime() + 60_000) continue;
    if (dias && !dias.includes(at.getDay())) continue;
    avisos.push({ id: BASE[id] + avisos.length, ...texto(at), at, rota });
  }
  return avisos;
}

export function montarPlano(prefs: LembretesPrefs, agora: Date): Aviso[] {
  const plano: Aviso[] = [];
  if (prefs.devocional.on)
    plano.push(...proximos("devocional", prefs.devocional.hora, agora, "/devocional", (d) => doDia(DEVOCIONAL, d)));
  if (prefs.noite.on)
    plano.push(...proximos("noite", prefs.noite.hora, agora, "/oracoes?categoria=noite", (d) => doDia(NOITE, d)));
  if (prefs.terco.on)
    plano.push(...proximos("terco", prefs.terco.hora, agora, "/terco", (d) => ({
      title: "Vamos rezar o terço? 📿",
      body: `Hoje, em família: ${MYSTERY_SET_NAMES[mysteryForDay(d.getDay())]}.`,
    }), prefs.terco.dias));
  if (prefs.saudade.on)
    SAUDADE_DIAS.forEach((n, i) =>
      plano.push({ id: BASE.saudade + i, ...SAUDADE[i], at: naHora(maisDias(agora, n), SAUDADE_HORA), rota: "/" }));
  return plano;
}

const horaValida = (h: unknown): h is string => typeof h === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(h);

/** Reads what was saved, falling back to the default for anything missing or broken. */
export function lerPrefs(texto: string | null): LembretesPrefs {
  let s: Partial<Record<LembreteId, { on?: unknown; hora?: unknown; dias?: unknown }>> = {};
  try { s = JSON.parse(texto ?? "{}") ?? {}; } catch { /* broken value: use the defaults */ }
  const p = PREFS_PADRAO;
  const comHora = (id: "devocional" | "noite" | "terco") => ({
    on: s[id]?.on === true,
    hora: horaValida(s[id]?.hora) ? (s[id]!.hora as string) : p[id].hora,
  });
  const dias = Array.isArray(s.terco?.dias) ? (s.terco!.dias as unknown[]).filter((d): d is number => Number.isInteger(d) && (d as number) >= 0 && (d as number) <= 6) : [];
  return {
    devocional: comHora("devocional"),
    noite: comHora("noite"),
    terco: { ...comHora("terco"), dias: dias.length ? dias : p.terco.dias },
    saudade: { on: s.saudade?.on !== false },
  };
}
