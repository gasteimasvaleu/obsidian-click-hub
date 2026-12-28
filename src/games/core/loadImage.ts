/** Loads a picture before a game starts, so nothing pops in while playing. */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Imagem do jogo não carregou: ${src.slice(0, 80)}`));
    img.src = src;
  });
}
