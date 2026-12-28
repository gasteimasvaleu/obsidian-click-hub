import type { Adventure, Progress } from "../core/adventure";
import { loadArt } from "../core/art";
import { HEARTS, LENGTH, STRETCHES, walkPoints, type Walk } from "./rules";

const BANNERS = [
  { title: "O mar se abriu!", text: "Toque na tela para pular" },
  { title: "Coragem!", text: "Dois toques pulam mais alto" },
  { title: "Falta pouco!", text: "A outra margem está perto" },
];

const distance = (walk: Walk, clock: number) =>
  walk.status === "won" ? 100 : Math.floor(((walk.stretch + clock / LENGTH) / STRETCHES.length) * 100);

const progress = (walk: Walk, clock: number): Progress => ({
  title: `Trecho ${walk.stretch + 1}/${STRETCHES.length}`,
  done: distance(walk, clock),
  total: 100,
  label: `${distance(walk, clock)}%`,
  hearts: walk.hearts,
  status: walk.status,
  points: walkPoints(walk),
  banner: BANNERS[walk.stretch],
});

export const marVermelho: Adventure = {
  title: "Mar Vermelho",
  background: "aventura/mar-fundo",
  hearts: HEARTS,
  picture: "aventura/mar-moises-correndo",
  message: "Deus abriu o mar! Ajude Moisés a chegar do outro lado.",
  steps: [
    { image: "aventura/mar-moises-pulando", text: "Toque para pular" },
    { image: "aventura/mar-coral", text: "Pule as pedras e os corais" },
    { image: "aventura/mar-tamborim", text: "5 tamborins dão um coração" },
  ],
  win: {
    title: "Do outro lado!",
    picture: "aventura/mar-tamborim",
    message: "Quando parece que não tem saída, Deus abre um caminho.",
    verse: "“Os israelitas desceram a pé enxuto no meio do mar.” (Êxodo 14,22)",
  },
  lose: {
    title: "Quase lá!",
    picture: "aventura/mar-moises-correndo",
    message: "O povo também teve medo, mas Deus estava com eles. Tente outra vez!",
    verse: "“O Senhor combaterá por vós.” (Êxodo 14,14)",
  },
  async start(host, { reducedMotion, onChange, onEnd }) {
    const { ART, startMar } = await import("./MarScene");
    const art = await loadArt("aventura", ART);
    return startMar(host, { art, reducedMotion, onChange: (walk, clock) => onChange(progress(walk, clock)), onEnd: (walk) => onEnd(progress(walk, 0)) });
  },
};
