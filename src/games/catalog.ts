/** Games that live in the app itself. The others come from the `games` table (admin area). */
export interface GameSummary {
  id: string;
  title: string;
  description: string;
  type: string;
  difficulty: string;
}

export const APP_GAMES: GameSummary[] = [
  {
    id: "mana-do-ceu",
    title: "Maná do Céu",
    description: "Leve o cesto e pegue o maná que cai do céu, só o bastante para cada dia.",
    type: "adventure",
    difficulty: "Fácil",
  },
  {
    id: "arca-de-noe",
    title: "Arca de Noé",
    description: "Ache os bichinhos iguais e leve cada par para a arca.",
    type: "adventure",
    difficulty: "Fácil",
  },
  {
    id: "mar-vermelho",
    title: "Mar Vermelho",
    description: "Atravesse o mar com Moisés e pule os obstáculos do caminho.",
    type: "adventure",
    difficulty: "Médio",
  },
  {
    id: "ovelha-perdida",
    title: "Ovelha Perdida",
    description: "Guie o pastor pelo campo, ache a ovelhinha e volte para casa.",
    type: "adventure",
    difficulty: "Fácil",
  },
  {
    id: "davi-e-golias",
    title: "Davi e Golias",
    description: "Mire com a funda de Davi e enfrente o gigante com cinco pedrinhas.",
    type: "adventure",
    difficulty: "Médio",
  },
  {
    id: "cenas-da-biblia",
    title: "Quebra-cabeça - Cenas da Bíblia",
    description: "Encaixe as peças e monte as histórias da Bíblia. Você escolhe quantas!",
    type: "puzzle",
    difficulty: "Fácil",
  },
  {
    id: "memoria-dos-santos",
    title: "Jogo da Memória - Amigos de Jesus",
    description: "Ache os pares dos santos e conheça um pouco da história de cada um.",
    type: "memory",
    difficulty: "Fácil",
  },
];

export const appGame = (id: string | undefined) => APP_GAMES.find((game) => game.id === id);
