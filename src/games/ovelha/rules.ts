import { shuffled } from "../puzzle/pieces";

/** Ovelha Perdida (Lucas 15): find the lamb in the maze and bring it home. Nobody loses. */
export interface Tile {
  row: number;
  col: number;
}

export interface Maze {
  /** `true` where there is a bush. */
  bushes: boolean[][];
  home: Tile;
  lamb: Tile;
}

/** Paths on the short and on the long side, and walls opened to make other ways round. */
export const LEVELS = [
  { short: 3, long: 4, openings: 1 },
  { short: 4, long: 6, openings: 2 },
  { short: 5, long: 8, openings: 4 },
] as const;
export const POINTS = 60;

export const DIRECTIONS: readonly Tile[] = [{ row: -1, col: 0 }, { row: 1, col: 0 }, { row: 0, col: -1 }, { row: 0, col: 1 }];

const move = (tile: Tile, { row, col }: Tile, steps = 1): Tile => ({ row: tile.row + row * steps, col: tile.col + col * steps });
export const same = (a: Tile, b: Tile) => a.row === b.row && a.col === b.col;
export const isOpen = ({ bushes }: Pick<Maze, "bushes">, { row, col }: Tile) => bushes[row]?.[col] === false;

/** Steps from `from` to every open tile. */
export function distances(maze: Pick<Maze, "bushes">, from: Tile): number[][] {
  const steps = maze.bushes.map((row) => row.map(() => Infinity));
  steps[from.row][from.col] = 0;
  const queue = [from];
  for (const tile of queue) {
    for (const direction of DIRECTIONS) {
      const next = move(tile, direction);
      if (!isOpen(maze, next) || steps[next.row][next.col] !== Infinity) continue;
      steps[next.row][next.col] = steps[tile.row][tile.col] + 1;
      queue.push(next);
    }
  }
  return steps;
}

export function makeMaze(level: number, wide: boolean, random: () => number = Math.random): Maze {
  const { short, long, openings } = LEVELS[level];
  const [cols, rows] = wide ? [long, short] : [short, long];
  const bushes = Array.from({ length: rows * 2 + 1 }, () => Array<boolean>(cols * 2 + 1).fill(true));
  const home = { row: rows * 2 - 1, col: Math.floor(cols / 2) * 2 + 1 };
  bushes[home.row][home.col] = false;
  const stack = [home];
  while (stack.length) {
    const tile = stack[stack.length - 1];
    const direction = shuffled(4, random).map((i) => DIRECTIONS[i]).find((d) => {
      const { row, col } = move(tile, d, 2);
      return bushes[row]?.[col] === true;
    });
    if (!direction) {
      stack.pop();
      continue;
    }
    for (const step of [1, 2]) {
      const { row, col } = move(tile, direction, step);
      bushes[row][col] = false;
    }
    stack.push(move(tile, direction, 2));
  }
  // The lamb waits as far from home as possible, still measured in the maze without shortcuts.
  const steps = distances({ bushes }, home);
  let lamb = home;
  steps.forEach((line, row) => line.forEach((n, col) => {
    if (n !== Infinity && n > steps[lamb.row][lamb.col]) lamb = { row, col };
  }));
  const walls: Tile[] = [];
  for (let row = 1; row < rows * 2; row++) for (let col = 1; col < cols * 2; col++) if (bushes[row][col] && row % 2 !== col % 2) walls.push({ row, col });
  const far = steps[lamb.row][lamb.col] * 0.6;
  let left: number = openings;
  for (const i of shuffled(walls.length, random)) {
    if (!left) break;
    const { row, col } = walls[i];
    bushes[row][col] = false;
    // A shortcut that leaves the lamb close to home is closed again.
    if (distances({ bushes }, home)[lamb.row][lamb.col] >= far) left -= 1;
    else bushes[row][col] = true;
  }
  return { bushes, home, lamb };
}

/** The same maze lying down, for when the screen turns. */
export function turned({ bushes, home, lamb }: Maze): Maze {
  const flip = ({ row, col }: Tile) => ({ row: col, col: row });
  return { bushes: bushes[0].map((_, col) => bushes.map((row) => row[col])), home: flip(home), lamb: flip(lamb) };
}

/**
 * Next step towards the finger, `ahead` tiles away: first the way where it is farther, then the other one.
 * Null when the finger is here or there is a bush in the way.
 */
export function stepTowards(maze: Maze, from: Tile, ahead: { row: number; col: number }): Tile | null {
  const vertical = { size: Math.abs(ahead.row), step: { row: Math.sign(ahead.row), col: 0 } };
  const horizontal = { size: Math.abs(ahead.col), step: { row: 0, col: Math.sign(ahead.col) } };
  const ways = vertical.size > horizontal.size ? [vertical, horizontal] : [horizontal, vertical];
  const way = ways.find(({ size, step }) => size > 0.5 && isOpen(maze, move(from, step)));
  return way ? move(from, way.step) : null;
}
