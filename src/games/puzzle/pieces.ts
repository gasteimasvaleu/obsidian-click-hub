/** Side of a piece: 0 = straight (border), 1 = tab outwards, -1 = hole. */
type Side = -1 | 0 | 1;

export interface PieceShape {
  row: number;
  col: number;
  top: Side;
  right: Side;
  bottom: Side;
  left: Side;
}

/** Room around the square of a piece for its tabs, as a fraction of the square. */
export const TAB_ROOM = 0.27;

/** Shapes of an n×n jigsaw: each tab fits the hole of its neighbour. */
export function makePieces(n: number, random: () => number = Math.random): PieceShape[] {
  const tab = (): Side => (random() < 0.5 ? 1 : -1);
  const below = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (): Side => (r === n - 1 ? 0 : tab())));
  const beside = Array.from({ length: n }, () => Array.from({ length: n }, (_, c): Side => (c === n - 1 ? 0 : tab())));
  const opposite = (side: Side) => (side === 0 ? 0 : -side) as Side;
  const pieces: PieceShape[] = [];
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      pieces.push({
        row,
        col,
        top: row === 0 ? 0 : opposite(below[row - 1][col]),
        right: beside[row][col],
        bottom: below[row][col],
        left: col === 0 ? 0 : opposite(beside[row][col - 1]),
      });
    }
  }
  return pieces;
}

export function shuffled(count: number, random: () => number = Math.random): number[] {
  const list = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Biggest square slots that fit `count` pieces in a w×h area. */
export function traySlots(count: number, w: number, h: number) {
  let best = { cols: 1, rows: count, size: 0 };
  for (let cols = 1; cols <= count; cols++) {
    const rows = Math.ceil(count / cols);
    const size = Math.min(w / cols, h / rows);
    if (size > best.size) best = { cols, rows, size };
  }
  return best;
}

/** Grid sizes the child can choose. */
export const PIECE_OPTIONS = [
  { value: 9, title: "9 peças", label: "Fácil" },
  { value: 16, title: "16 peças", label: "Médio" },
  { value: 25, title: "25 peças", label: "Difícil" },
] as const;

/** Traces the outline of a piece whose square starts at (x, y) and measures `size`. */
export function tracePiece(ctx: CanvasRenderingContext2D, shape: PieceShape, x: number, y: number, size: number) {
  const corners: Array<[number, number]> = [[x, y], [x + size, y], [x + size, y + size], [x, y + size]];
  const sides = [shape.top, shape.right, shape.bottom, shape.left];
  ctx.beginPath();
  ctx.moveTo(x, y);
  sides.forEach((side, i) => {
    const [ax, ay] = corners[i];
    const [bx, by] = corners[(i + 1) % 4];
    if (side === 0) return ctx.lineTo(bx, by);
    const ux = (bx - ax) / size;
    const uy = (by - ay) / size;
    // Along the side (a) and outwards from it (o), both as fractions of the size.
    const at = (a: number, o: number): [number, number] => [
      ax + (ux * a + uy * o * side) * size,
      ay + (uy * a - ux * o * side) * size,
    ];
    const curve = (p: [number, number], q: [number, number], end: [number, number]) =>
      ctx.bezierCurveTo(...at(...p), ...at(...q), ...at(...end));
    ctx.lineTo(...at(0.36, 0));
    curve([0.42, 0], [0.43, 0.04], [0.4, 0.09]);
    curve([0.34, 0.19], [0.42, 0.25], [0.5, 0.25]);
    curve([0.58, 0.25], [0.66, 0.19], [0.6, 0.09]);
    curve([0.57, 0.04], [0.58, 0], [0.64, 0]);
    ctx.lineTo(bx, by);
  });
  ctx.closePath();
}
