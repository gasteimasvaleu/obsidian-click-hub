import type { Adventure, Progress } from "../core/adventure";
import { loadArt } from "../core/art";
import { DAYS, HEARTS, manaPoints, type Run } from "./rules";

const progress = (run: Run): Progress => {
  const sixth = run.day === DAYS.length - 1;
  return {
    title: `Dia ${run.day + 1}/${DAYS.length}`,
    done: run.gathered,
    total: DAYS[run.day].goal,
    hearts: run.hearts,
    status: run.status,
    points: manaPoints(run),
    banner: {
      title: `Dia ${run.day + 1}`,
      text: sixth ? "Porção dobrada: amanhã é dia de descanso!" : run.day === 0 ? "Pegue só o bastante para hoje" : "Mais maná para hoje!",
    },
  };
};

export const mana: Adventure = {
  title: "Maná do Céu",
  background: "mana/fundo",
  hearts: HEARTS,
  picture: "mana/cesto",
  message: "No deserto, o povo de Deus tinha fome. Então Deus fez chover pão do céu!",
  steps: [
    { image: "mana/mana", text: "Arraste o cesto e pegue o maná" },
    { image: "mana/orvalho", text: "O dourado vale por dois" },
    { image: "mana/estragado", text: "Fuja do maná estragado" },
  ],
  win: {
    title: "Dia de descanso!",
    picture: "mana/cesto",
    message: "Deus cuida de nós um dia de cada vez.",
    verse: "“Este é o pão que o Senhor vos manda para comer.” (Êxodo 16,15)",
  },
  lose: {
    title: "Quase lá!",
    picture: "mana/estragado",
    message: "O maná guardado demais estragava. Deus manda um novo todo dia: tente outra vez!",
    verse: "Êxodo 16,20",
  },
  async start(host, { reducedMotion, onChange, onEnd }) {
    const { ART, startMana } = await import("./ManaScene");
    const art = await loadArt("mana", ART);
    return startMana(host, { art, reducedMotion, onChange: (run) => onChange(progress(run)), onEnd: (run) => onEnd(progress(run)) });
  },
};
