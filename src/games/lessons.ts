import { slug } from "./slug";

interface Lesson {
  message: string;
  verse?: string;
}

/** End of the games of the admin area, by a part of the title. */
const LESSONS: [string, Lesson][] = [
  ["criacao", { message: "Tudo o que existe foi feito por Deus com amor!", verse: "“No princípio, Deus criou o céu e a terra.” (Gênesis 1,1)" }],
  ["adao-e-eva", { message: "Deus fez você com muito carinho e nunca deixa de amar você.", verse: "“Deus criou o homem à sua imagem.” (Gênesis 1,27)" }],
];

export const lessonFor = (title: string): Lesson =>
  LESSONS.find(([part]) => slug(title).includes(part))?.[1] ?? { message: "Quem conhece a Palavra de Deus fica mais perto dele!" };

/** "Jogo da Memória - Adão e Eva" -> "Adão e Eva", for the small header of a game. */
export const shortTitle = (title: string) => title.split(" - ").at(-1);
