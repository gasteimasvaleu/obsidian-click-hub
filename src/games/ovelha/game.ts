import type { Adventure, Progress } from "../core/adventure";
import { loadArt } from "../core/art";
import type { Search } from "./OvelhaScene";
import { LEVELS, POINTS } from "./rules";

const progress = ({ level, found, won }: Search): Progress => ({
  title: `Campo ${level + 1}/${LEVELS.length}`,
  done: won ? 2 : found ? 1 : 0,
  total: 2,
  hearts: 0,
  status: won ? "won" : "playing",
  points: won ? POINTS : 0,
  banner: found
    ? { title: "Achou!", text: "Agora leve a ovelhinha para casa" }
    : { title: `Campo ${level + 1}`, text: level ? "Outra ovelhinha se perdeu!" : "Segure o dedo e guie o pastor" },
});

export const ovelha: Adventure = {
  title: "Ovelha Perdida",
  background: "aventura/ovelha-grama",
  hearts: 0,
  picture: "aventura/ovelha-pastor",
  message: "Uma ovelhinha se perdeu! O pastor não descansa até encontrar.",
  steps: [
    { image: "aventura/ovelha-pastor", text: "Segure o dedo e guie o pastor" },
    { image: "aventura/ovelha-ovelhinha", text: "Ache a ovelhinha" },
    { image: "aventura/ovelha-curral", text: "Leve-a para casa" },
  ],
  win: {
    title: "Que alegria!",
    picture: "aventura/ovelha-ovelhinha",
    message: "Jesus é o Bom Pastor: ele nunca desiste de você.",
    verse: "“Regozijai-vos comigo, achei a minha ovelha que se havia perdido.” (Lucas 15,6)",
  },
  async start(host, { reducedMotion, top, onChange, onEnd }) {
    const { ART, startOvelha } = await import("./OvelhaScene");
    const art = await loadArt("aventura", ART);
    return startOvelha(host, { art, reducedMotion, top, onChange: (search) => onChange(progress(search)), onEnd: (search) => onEnd(progress(search)) });
  },
};
