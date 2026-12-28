import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon3D } from "@/components/Icon3D";
import { sfx } from "@/games/core/sfx";
import { fullRows, type MemoryCard, type MemoryPair } from "@/games/memory/memory";
import { cn } from "@/lib/utils";

/** Width ÷ height of a card. */
const RATIO = 0.82;
/** Below this width the name does not fit under the picture; it shows when the pair is found. */
const NAME_WIDTH = 66;
/** Biggest letters with which the longest word of the name still fits in one line. */
const nameSize = (name: string, width: number) =>
  Math.min(width * 0.17, (width * 0.8) / (Math.max(...name.split(" ").map((word) => word.length)) * 0.64));
/** Soft backgrounds, one per pair. */
const TINTS = ["#ffe3ec", "#dff1ff", "#fff1c9", "#e2f8dc", "#ece2ff", "#ffe6d1", "#d6f6f2", "#fbe0ff"];

interface MemoryBoardProps {
  pairs: MemoryPair[];
  cards: MemoryCard[];
  onMatch: (pair: MemoryPair, found: number) => void;
  onDone: (attempts: number) => void;
}

export function MemoryBoard({ pairs, cards, onMatch, onDone }: MemoryBoardProps) {
  const areaRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState({ cols: 3, width: 0 });
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<ReadonlySet<number>>(new Set());
  const attempts = useRef(0);
  const timers = useRef<number[]>([]);

  useLayoutEffect(() => {
    const area = areaRef.current;
    const fit = () => {
      const { cols, width } = fullRows(cards.length, area.clientWidth, area.clientHeight, RATIO);
      setLayout({ cols, width: Math.min(width, 190) });
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(area);
    return () => observer.disconnect();
  }, [cards.length]);

  useEffect(() => () => timers.current.forEach((timer) => clearTimeout(timer)), []);
  const later = (ms: number, run: () => void) => timers.current.push(window.setTimeout(run, ms));

  const flip = (card: MemoryCard) => {
    if (open.length === 2 || open.includes(card.id) || found.has(card.pair)) return;
    sfx.play("pick");
    const now = [...open, card.id];
    setOpen(now);
    if (now.length < 2) return;
    attempts.current += 1;
    const first = cards.find((other) => other.id === now[0]);
    if (first.pair !== card.pair) {
      later(1100, () => {
        sfx.play("drop");
        setOpen([]);
      });
      return;
    }
    later(420, () => {
      const total = new Set(found).add(card.pair);
      setFound(total);
      setOpen([]);
      const done = total.size === pairs.length;
      sfx.play(done ? "win" : "golden");
      onMatch(pairs[card.pair], total.size);
      // Time to read about the last pair before the end card.
      if (done) later(1900, () => onDone(attempts.current));
    });
  };

  const { cols, width } = layout;
  return (
    <div ref={areaRef} className="mx-3 flex min-h-0 flex-1 items-center justify-center">
      <div className="grid justify-center" style={{ gridTemplateColumns: `repeat(${cols}, ${width}px)` }}>
        {width > 0 && cards.map((card, position) => {
          const pair = pairs[card.pair];
          const matched = found.has(card.pair);
          const up = matched || open.includes(card.id);
          return (
            <button
              key={card.id}
              type="button"
              // Turns as the finger lands: Safari drops the click of one of two very quick taps.
              onPointerDown={(event) => event.button === 0 && flip(card)}
              // Only for the keyboard and screen readers, whose clicks have no pointer.
              onClick={(event) => event.detail === 0 && flip(card)}
              aria-label={up ? pair.name : `Carta ${position + 1}, virada para baixo`}
              className="memory-card p-[3.5%]"
              style={{ height: width / RATIO, animationDelay: `${position * 28}ms` }}
            >
              <span className={cn("memory-card-inner", up && "is-up", matched && "is-found")}>
                <span className="memory-card-face memory-card-back" aria-hidden="true">
                  <Icon3D name="oracao-espirito-santo" loading="eager" className="size-[62%]" />
                </span>
                <span className="memory-card-face memory-card-front" aria-hidden="true" style={{ backgroundColor: TINTS[card.pair % TINTS.length] }}>
                  {pair.image ? (
                    <>
                      <img src={pair.image} alt="" draggable={false} className={cn("min-h-0 w-full flex-1", pair.full ? "object-cover" : "object-contain")} />
                      {width >= NAME_WIDTH && <span className="flex min-h-[2.3em] w-full items-center justify-center bg-white/80 px-1 text-center font-extrabold leading-[1.1] text-[#3b1579]" style={{ fontSize: Math.max(8.5, width * 0.092) }}><span className="line-clamp-2">{pair.name}</span></span>}
                    </>
                  ) : (
                    <span className="flex h-full items-center px-1 text-center font-extrabold leading-tight text-[#3b1579]" style={{ fontSize: nameSize(pair.name, width) }}>{pair.name}</span>
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
