import { slug } from "../slug";

/** Pictures of the jigsaw scenes: `src/assets/jogos/quebra-cabeca/<title-without-accents>.webp`, square. */
const pictures = import.meta.glob<string>("/src/assets/jogos/quebra-cabeca/*.webp", { eager: true, query: "?url", import: "default" });

export interface PuzzleSceneInfo {
  title: string;
  verse: string;
  image: string;
  lesson: string;
}

/** One short sentence for the end of each scene. */
const LESSONS: Record<string, string> = {
  "a-criacao-de-adao": "Deus fez cada um de nós com muito carinho.",
  "adao-recebe-o-sopro-da-vida": "A vida é um presente de Deus.",
  "a-criacao-de-eva": "Deus não quis que ninguém ficasse sozinho.",
  "adao-e-eva-juntos-no-eden": "Tudo o que Deus criou é bom, e nós ajudamos a cuidar.",
  "o-aviso-de-deus": "Deus nos avisa porque nos ama.",
  "a-serpente-e-eva": "Quando algo parece errado, escute a voz de Deus.",
  "noe-e-a-arca": "Noé confiou em Deus, e Deus cuidou dele.",
  "o-bom-pastor": "Jesus conhece cada ovelhinha pelo nome.",
  "davi-e-golias": "Com Deus, até os pequenos são corajosos.",
  "jonas-e-o-grande-peixe": "Deus sempre dá uma nova chance.",
  "o-nascimento-de-jesus": "Jesus nasceu para morar pertinho de nós.",
  "a-multiplicacao-dos-paes": "Quando dividimos, Deus faz o pouco virar muito.",
};

/** Scenes of the "Cenas da Bíblia" puzzle. One without a picture yet stays out of the game. */
const BIBLE_SCENES = [
  { title: "Noé e a Arca", verse: "Gênesis 7" },
  { title: "Davi e Golias", verse: "1 Samuel 17" },
  { title: "Jonas e o Grande Peixe", verse: "Jonas 2" },
  { title: "O Nascimento de Jesus", verse: "Lucas 2" },
  { title: "O Bom Pastor", verse: "João 10,11" },
  { title: "A Multiplicação dos Pães", verse: "João 6" },
];

export function withPictures(scenes: { title: string; verse: string }[]): PuzzleSceneInfo[] {
  return scenes.flatMap(({ title, verse }) => {
    const name = slug(title);
    const image = pictures[`/src/assets/jogos/quebra-cabeca/${name}.webp`];
    return image ? [{ title, verse, image, lesson: LESSONS[name] ?? "" }] : [];
  });
}

export const bibleScenes = () => withPictures(BIBLE_SCENES);
