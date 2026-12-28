import type { Adventure, Progress } from "../core/adventure";
import { loadArt } from "../core/art";
import { boardingPoints, ROUNDS, type Boarding } from "./rules";

const BANNERS = [
  { title: "Dois de cada!", text: "Arraste um bichinho até o par dele" },
  { title: "Vem mais gente!", text: "Agora eles passeiam pelo campo" },
  { title: "A chuva vem aí!", text: "Leve todos para a arca" },
];

const progress = (boarding: Boarding): Progress => ({
  title: `Grupo ${boarding.round + 1}/${ROUNDS.length}`,
  done: boarding.aboard,
  total: ROUNDS[boarding.round].pairs,
  hearts: 0,
  status: boarding.status,
  points: boardingPoints(boarding),
  banner: BANNERS[boarding.round],
});

export const arca: Adventure = {
  title: "Arca de Noé",
  background: "aventura/arca-fundo",
  hearts: 0,
  upright: true,
  picture: "aventura/arca-leao",
  message: "Vai chover muito! Ajude Noé a levar os animais para a arca, dois de cada.",
  steps: [
    { image: "aventura/arca-ovelha", text: "Arraste um bichinho" },
    { image: "aventura/arca-zebra", text: "Solte em cima do igual" },
    { image: "aventura/arca-elefante", text: "O par entra na arca" },
  ],
  win: {
    title: "Todos na arca!",
    picture: "aventura/arca-girafa",
    message: "Noé ouviu a Deus e cuidou de todos os animais.",
    verse: "“Noé fez tudo o que o Senhor lhe tinha ordenado.” (Gênesis 7,5)",
  },
  async start(host, { reducedMotion, onChange, onEnd }) {
    const { ART, startArca } = await import("./ArcaScene");
    const art = await loadArt("aventura", ART);
    return startArca(host, { art, reducedMotion, onChange: (boarding) => onChange(progress(boarding)), onEnd: (boarding) => onEnd(progress(boarding)) });
  },
};
