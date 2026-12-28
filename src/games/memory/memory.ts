import { FIGURINHAS } from "@/lib/figurinhas/catalogo";
import { imagemFigurinha } from "@/lib/figurinhas/imagens";
import { shuffled } from "../puzzle/pieces";
import { slug } from "../slug";

export interface MemoryPair {
  name: string;
  text: string;
  /** Empty: the card shows the name in big letters. */
  image: string;
  /** The picture has its own background and fills the card. */
  full?: boolean;
}

export interface MemoryCard {
  id: number;
  pair: number;
}

export const PAIR_OPTIONS = [
  { value: 6, title: "6 pares", label: "Fácil" },
  { value: 8, title: "8 pares", label: "Médio" },
  { value: 12, title: "12 pares", label: "Difícil" },
] as const;

/** Pictures of the cards: `src/assets/jogos/memoria/<name-without-accents>.webp`, square. */
const pictures = import.meta.glob<string>("/src/assets/jogos/memoria/*.webp", { eager: true, query: "?url", import: "default" });

export const pairsFromAdmin = (pairs: { card1: string; card2: string }[]): MemoryPair[] =>
  pairs.map(({ card1, card2 }) => ({ name: card1, text: card2, image: pictures[`/src/assets/jogos/memoria/${slug(card1)}.webp`] ?? "", full: true }));

export const saintPairs = (): MemoryPair[] =>
  FIGURINHAS.map(({ id, nome, historia }) => ({ name: nome, text: historia, image: imagemFigurinha(id) }));

/** Picks `count` pairs of the deck, different every time, and shuffles two cards of each. */
export function deal(deck: MemoryPair[], count: number, random: () => number = Math.random) {
  const pairs = shuffled(deck.length, random).slice(0, count).map((i) => deck[i]);
  const cards: MemoryCard[] = shuffled(pairs.length * 2, random).map((id) => ({ id, pair: Math.floor(id / 2) }));
  return { pairs, cards };
}

/** Points: more for more pairs, plus a bonus for few attempts. */
export function memoryPoints(pairs: number, attempts: number) {
  const base = pairs <= 6 ? 20 : pairs <= 8 ? 30 : 40;
  if (attempts <= pairs) return base * 2;
  if (attempts <= pairs * 1.5) return base * 1.5;
  if (attempts <= pairs * 2) return base * 1.25;
  return base;
}

/** Columns that give the biggest cards with every row complete. `ratio`: width ÷ height of a card. */
export function fullRows(count: number, width: number, height: number, ratio: number) {
  let best = { cols: 1, width: 0 };
  for (let cols = 2; cols <= count / 2; cols++) {
    if (count % cols) continue;
    const card = Math.floor(Math.min(width / cols, (height / (count / cols)) * ratio));
    if (card > best.width) best = { cols, width: card };
  }
  return best;
}
