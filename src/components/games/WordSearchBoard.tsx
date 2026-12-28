import { useRef, useState, type PointerEvent } from "react";
import { sfx } from "@/games/core/sfx";
import { lineBetween, wordAt, type Cell, type HiddenWord, type WordSearch } from "@/games/wordsearch/wordsearch";

/** Colours of the traces, one per word found. */
const TRACE_COLORS = ["#ff5c8a", "#2f9bff", "#ffb000", "#2fbf5b", "#9b5cff", "#ff7a2f", "#12b8b0", "#e14fd0"];

export interface FoundWord {
  word: HiddenWord;
  cells: Cell[];
  color: string;
}

interface WordSearchBoardProps {
  puzzle: WordSearch;
  found: FoundWord[];
  /** Cell that blinks as a hint. */
  hint: Cell | null;
  onFind: (found: FoundWord) => void;
}

const same = (a: Cell, b: Cell) => a.row === b.row && a.col === b.col;

export function WordSearchBoard({ puzzle, found, hint, onFind }: WordSearchBoardProps) {
  const { size, grid } = puzzle;
  const boardRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<Cell | null>(null);
  const [line, setLine] = useState<Cell[]>([]);
  const [missed, setMissed] = useState<Cell[]>([]);
  const color = TRACE_COLORS[found.length % TRACE_COLORS.length];

  const cellAt = (event: PointerEvent): Cell => {
    const box = boardRef.current.getBoundingClientRect();
    const at = (position: number, length: number) => Math.min(size - 1, Math.max(0, Math.floor((position / length) * size)));
    return { row: at(event.clientY - box.top, box.height), col: at(event.clientX - box.left, box.width) };
  };

  const begin = (event: PointerEvent) => {
    if (!event.isPrimary) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    startRef.current = cellAt(event);
    setMissed([]);
    setLine([startRef.current]);
    sfx.unlock();
    sfx.play("pick");
  };
  const move = (event: PointerEvent) => {
    if (!startRef.current || !event.isPrimary) return;
    const next = lineBetween(startRef.current, cellAt(event), size);
    if (next.length === line.length && same(next.at(-1), line.at(-1))) return;
    if (next.length > line.length) sfx.play("pick");
    setLine(next);
  };
  const end = (event: PointerEvent) => {
    if (!startRef.current || !event.isPrimary) return;
    startRef.current = null;
    setLine([]);
    const word = line.length > 1 && event.type === "pointerup" ? wordAt(puzzle, line) : undefined;
    if (word && !found.some((other) => other.word === word)) onFind({ word, cells: line, color });
    else if (line.length > 1) {
      sfx.play("drop");
      setMissed(line);
    }
  };

  const covered = [...found.flatMap(({ cells }) => cells), ...line];
  const trace = (cells: Cell[], stroke: string, className?: string) => (
    <line
      x1={cells[0].col + 0.5} y1={cells[0].row + 0.5}
      // A line without length would not be painted by every browser.
      x2={cells.at(-1).col + 0.5 + (cells.length === 1 ? 0.001 : 0)} y2={cells.at(-1).row + 0.5}
      stroke={stroke} strokeWidth={0.8} strokeLinecap="round" className={className}
    />
  );

  return (
    <div
      ref={boardRef}
      onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
      className="relative aspect-square w-full cursor-pointer touch-none select-none"
    >
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        {found.map(({ word, cells, color: stroke }) => <g key={word.letters}>{trace(cells, stroke, "word-trace")}</g>)}
        {missed.length > 0 && <g key={`${missed[0].row}-${missed[0].col}-${missed.length}`} onAnimationEnd={() => setMissed([])}>{trace(missed, "#a79fc0", "word-missed")}</g>}
        {line.length > 0 && trace(line, color)}
        {hint && <circle cx={hint.col + 0.5} cy={hint.row + 0.5} r={0.46} className="word-hint" />}
      </svg>
      <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
        {grid.flatMap((row, r) => row.map((letter, c) => (
          <span
            key={`${r}-${c}`}
            className="flex items-center justify-center font-extrabold leading-none transition-colors duration-150"
            style={{ fontSize: `clamp(14px, ${58 / size}cqw, 38px)`, color: covered.some((cell) => cell.row === r && cell.col === c) ? "#fff" : "#3b1579" }}
          >
            {letter}
          </span>
        )))}
      </div>
    </div>
  );
}
