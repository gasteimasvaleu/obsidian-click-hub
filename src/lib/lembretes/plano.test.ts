import { expect, test } from "vitest";
import { ehLembrete, lerPrefs, montarPlano, PREFS_PADRAO } from "./plano";

const agora = new Date(2026, 11, 22, 8, 0); // terça-feira, 8h
const tudo = {
  devocional: { on: true, hora: "07:00" },
  noite: { on: true, hora: "20:30" },
  terco: { on: true, hora: "18:00", dias: [0, 1, 2, 3, 4, 5, 6] },
  saudade: { on: true },
};
const da = (rota: string, prefs = tudo) => montarPlano(prefs, agora).filter((a) => a.rota === rota);

test("cabe no limite de 64 avisos do iPhone, sem números repetidos nem avisos no passado", () => {
  const plano = montarPlano(tudo, agora);
  expect(plano.length).toBe(62);
  expect(new Set(plano.map((a) => a.id)).size).toBe(62);
  expect(plano.every((a) => a.at > agora && ehLembrete(a.id))).toBe(true);
});

test("horário que já passou hoje começa amanhã; o que não passou começa hoje", () => {
  expect(da("/devocional")[0].at).toEqual(new Date(2026, 11, 23, 7, 0));
  expect(da("/oracoes?categoria=noite")[0].at).toEqual(new Date(2026, 11, 22, 20, 30));
});

test("terço só nos dias escolhidos, com os mistérios certos", () => {
  const domingos = da("/terco", { ...tudo, terco: { on: true, hora: "18:00", dias: [0] } });
  expect(domingos.length).toBe(20);
  expect(domingos.every((a) => a.at.getDay() === 0 && a.body.includes("Gloriosos"))).toBe(true);
});

test("saudade vem com 3 e 10 dias sem abrir", () => {
  expect(da("/").map((a) => a.at)).toEqual([new Date(2026, 11, 25, 10, 0), new Date(2027, 0, 1, 10, 0)]);
});

test("nada ligado, nada agendado", () => {
  expect(montarPlano({ ...PREFS_PADRAO, saudade: { on: false } }, agora)).toEqual([]);
});

test("dois dias seguidos não repetem o texto, e refazer não muda o texto do dia", () => {
  const a = da("/devocional");
  expect(a[0].title).not.toBe(a[1].title);
  const depois = montarPlano(tudo, new Date(2026, 11, 23, 9, 0)).find((x) => x.rota === "/devocional")!;
  expect(depois.at).toEqual(a[1].at);
  expect(depois.title).toBe(a[1].title);
});

test("preferências estragadas voltam ao padrão", () => {
  expect(lerPrefs("{quebrado")).toEqual(PREFS_PADRAO);
  expect(lerPrefs(null)).toEqual(PREFS_PADRAO);
  expect(lerPrefs('{"terco":{"on":true,"hora":"99:00","dias":[9]}}').terco).toEqual({ on: true, hora: "18:00", dias: [0, 1, 2, 3, 4, 5, 6] });
});
