import type { Adventure, Progress } from "../core/adventure";
import { loadArt } from "../core/art";
import { duelPoints, HEARTS, ROUNDS, type Duel } from "./rules";

const BANNERS = [
  { title: "Primeira pedra", text: "Puxe para trás, mire e solte" },
  { title: "Segunda pedra", text: "Agora Golias anda!" },
  { title: "Terceira pedra", text: "Ele está mais rápido" },
  { title: "Quarta pedra", text: "Cuidado com o escudo!" },
  { title: "Última pedra!", text: "Confie em Deus e mire bem" },
];

const progress = (duel: Duel): Progress => ({
  title: "Davi e Golias",
  done: duel.hits,
  total: ROUNDS.length,
  hearts: duel.hearts,
  status: duel.status,
  points: duelPoints(duel),
  banner: BANNERS[Math.min(duel.hits, ROUNDS.length - 1)],
});

export const davi: Adventure = {
  title: "Davi e Golias",
  background: "aventura/davi-fundo",
  hearts: HEARTS,
  upright: true,
  picture: "aventura/davi-davi",
  message: "Davi era pequeno, mas confiava em Deus. Ele pegou cinco pedrinhas e enfrentou o gigante!",
  steps: [
    { image: "aventura/davi-pedrinha", text: "Puxe para trás e solte" },
    { image: "aventura/davi-golias", text: "Acerte Golias cinco vezes" },
    { image: "aventura/davi-escudo", text: "Desvie do escudo" },
  ],
  win: {
    title: "Davi venceu!",
    picture: "aventura/davi-davi",
    message: "Com Deus, até o pequeno vence um gigante.",
    verse: "“Eu, porém, vou contra ti em nome do Senhor dos exércitos.” (1 Samuel 17,45)",
  },
  lose: {
    title: "Quase lá!",
    picture: "aventura/davi-pedrinha",
    message: "Davi não desistiu, porque sabia que Deus estava com ele. Tente outra vez!",
    verse: "“A batalha é do Senhor.” (1 Samuel 17,47)",
  },
  async start(host, { reducedMotion, onChange, onEnd }) {
    const { ART, startDavi } = await import("./DaviScene");
    const art = await loadArt("aventura", ART);
    return startDavi(host, { art, reducedMotion, onChange: (duel) => onChange(progress(duel)), onEnd: (duel) => onEnd(progress(duel)) });
  },
};
