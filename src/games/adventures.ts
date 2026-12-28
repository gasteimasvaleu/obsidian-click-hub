import { arca } from "./arca/game";
import type { Adventure } from "./core/adventure";
import { davi } from "./davi/game";
import { mana } from "./mana/game";
import { marVermelho } from "./mar-vermelho/game";
import { ovelha } from "./ovelha/game";

/** By the id in `APP_GAMES`. */
export const ADVENTURES: Record<string, Adventure> = {
  "mana-do-ceu": mana,
  "mar-vermelho": marVermelho,
  "davi-e-golias": davi,
  "arca-de-noe": arca,
  "ovelha-perdida": ovelha,
};
