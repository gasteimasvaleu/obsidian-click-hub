// Calendário litúrgico romano (Brasil), calculado localmente.
export type Cor = "verde" | "roxo" | "branco" | "vermelho" | "rosa";
export type Tempo = "Advento" | "Natal" | "Quaresma" | "Semana Santa" | "Páscoa" | "Tempo Comum";
export type DiaLiturgico = { tempo: Tempo; semana?: number; cor: Cor; festa?: string };

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day, 12);
const add = (dt: Date, n: number) => { const r = new Date(dt); r.setDate(r.getDate() + n); return r; };
const diff = (a: Date, b: Date) => Math.round((a.getTime() - b.getTime()) / 86400000);
const norm = (dt: Date) => d(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());

export function pascoa(y: number): Date {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, dd = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - dd - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return d(y, month, day);
}

/** 1º Domingo do Advento: 4º domingo antes do Natal. */
export function adventoInicio(y: number): Date {
  const natal = d(y, 12, 25);
  const dow = natal.getDay();
  return add(natal, -(dow === 0 ? 7 : dow) - 21);
}

/** Epifania no Brasil: domingo entre 2 e 8 de janeiro. Batismo do Senhor: domingo seguinte (ou segunda, se Epifania for 7 ou 8). */
/** No Brasil, o domingo entre 2 e 8 de janeiro. */
export function epifania(y: number): Date {
  const jan2 = d(y, 1, 2);
  return add(jan2, (7 - jan2.getDay()) % 7);
}
export function batismoDoSenhor(y: number): Date {
  const epif = epifania(y);
  return epif.getDate() >= 7 ? add(epif, 1) : add(epif, 7);
}

const FIXAS: Record<string, [string, Cor]> = {
  "01-01": ["Santa Maria, Mãe de Deus", "branco"],
  "02-02": ["Apresentação do Senhor", "branco"],
  "03-19": ["São José", "branco"],
  "03-25": ["Anunciação do Senhor", "branco"],
  "06-24": ["Nascimento de São João Batista", "branco"],
  "06-29": ["São Pedro e São Paulo", "vermelho"],
  "08-06": ["Transfiguração do Senhor", "branco"],
  "08-15": ["Assunção de Nossa Senhora", "branco"],
  "09-29": ["São Miguel, Gabriel e Rafael", "branco"],
  "10-04": ["São Francisco de Assis", "branco"],
  "10-12": ["Nossa Senhora Aparecida", "branco"],
  "11-01": ["Todos os Santos", "branco"],
  "11-02": ["Fiéis Defuntos", "roxo"],
  "12-08": ["Imaculada Conceição", "branco"],
  "12-12": ["Nossa Senhora de Guadalupe", "branco"],
  "12-25": ["Natal do Senhor", "branco"],
};

export function diaLiturgico(input: Date): DiaLiturgico {
  const dt = norm(input), y = dt.getFullYear();
  const p = pascoa(y), cinzas = add(p, -46), ramos = add(p, -7), pentecostes = add(p, 49);
  const adv = adventoInicio(y), batismo = batismoDoSenhor(y);
  let base: DiaLiturgico;
  if (dt >= adv && dt < d(y, 12, 25)) {
    const semana = Math.floor(diff(dt, adv) / 7) + 1;
    base = { tempo: "Advento", semana, cor: semana === 3 && dt.getDay() === 0 ? "rosa" : "roxo" };
  } else if (dt >= d(y, 12, 25) || dt <= batismo) {
    base = { tempo: "Natal", cor: "branco" };
    if (+dt === +epifania(y)) base.festa = "Epifania do Senhor";
    if (+dt === +batismo) base.festa = "Batismo do Senhor";
  } else if (dt >= cinzas && dt < ramos) {
    const semana = dt < add(p, -42) ? 0 : Math.floor(diff(dt, add(p, -42)) / 7) + 1;
    base = { tempo: "Quaresma", semana: semana || undefined, cor: semana === 4 && dt.getDay() === 0 ? "rosa" : "roxo" };
    if (+dt === +cinzas) base.festa = "Quarta-feira de Cinzas";
  } else if (dt >= ramos && dt < p) {
    base = { tempo: "Semana Santa", cor: "roxo" };
    const n = diff(dt, ramos);
    if (n === 0) Object.assign(base, { cor: "vermelho", festa: "Domingo de Ramos" });
    if (n === 4) Object.assign(base, { cor: "branco", festa: "Quinta-feira Santa" });
    if (n === 5) Object.assign(base, { cor: "vermelho", festa: "Sexta-feira da Paixão" });
    if (n === 6) base.festa = "Sábado Santo";
  } else if (dt >= p && dt <= pentecostes) {
    base = { tempo: "Páscoa", semana: Math.floor(diff(dt, p) / 7) + 1, cor: "branco" };
    if (+dt === +p) base.festa = "Domingo de Páscoa";
    if (+dt === +add(p, 42)) base.festa = "Ascensão do Senhor";
    if (+dt === +pentecostes) Object.assign(base, { cor: "vermelho", festa: "Pentecostes" });
  } else {
    base = { tempo: "Tempo Comum", cor: "verde" };
    if (+dt === +add(p, 56)) Object.assign(base, { cor: "branco", festa: "Santíssima Trindade" });
    if (+dt === +add(p, 60)) Object.assign(base, { cor: "branco", festa: "Corpus Christi" });
    if (+dt === +add(p, 68)) Object.assign(base, { cor: "branco", festa: "Sagrado Coração de Jesus" });
    if (+dt === +add(adv, -7)) Object.assign(base, { cor: "branco", festa: "Cristo Rei" });
  }
  const key = `${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  const fixa = FIXAS[key];
  if (fixa && !base.festa && base.tempo !== "Semana Santa") { base.festa = fixa[0]; base.cor = fixa[1]; }
  return base;
}

export const rotuloTempo = (l: DiaLiturgico) => (l.semana ? `${l.tempo} · ${l.semana}ª semana` : l.tempo);

/** Semana do Advento (1–4) da data, ou null fora do Advento. */
export function semanaAdvento(dt: Date): number | null {
  const l = diaLiturgico(dt);
  return l.tempo === "Advento" ? l.semana ?? 1 : null;
}

/** Datas (ISO) de um mês, com os dias anteriores em branco para montar a grade começando no domingo. */
export function gradeDoMes(y: number, m: number): (Date | null)[] {
  const first = d(y, m, 1), out: (Date | null)[] = Array(first.getDay()).fill(null);
  for (let i = 1; i <= new Date(y, m, 0).getDate(); i++) out.push(d(y, m, i));
  return out;
}
