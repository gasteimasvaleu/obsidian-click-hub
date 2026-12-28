import { loadImage } from "./loadImage";

/** Pictures of the adventure games. A `.webp` replaces the temporary `.svg` drawing with the same name. */
const files = import.meta.glob<string>("/src/assets/jogos/{mana,aventura}/*.{svg,webp}", { eager: true, query: "?url", import: "default" });

/** `path`: folder and name, as in "mana/cesto". */
export const gamePicture = (path: string): string =>
  files[`/src/assets/jogos/${path}.webp`] ?? files[`/src/assets/jogos/${path}.svg`];

export type Art<Name extends string> = Record<Name, HTMLImageElement>;

export async function loadArt<Name extends string>(folder: string, names: readonly Name[]): Promise<Art<Name>> {
  const images = await Promise.all(names.map((name) => loadImage(gamePicture(`${folder}/${name}`))));
  return Object.fromEntries(names.map((name, i) => [name, images[i]])) as Art<Name>;
}
