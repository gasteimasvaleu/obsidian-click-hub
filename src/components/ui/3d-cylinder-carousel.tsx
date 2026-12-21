import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type CylinderItem = {
  id: string;
  title: string;
  /** What fills the card. */
  card: ReactNode;
  /** Small picture for the picker row under the cylinder. */
  thumb: ReactNode;
};

type CylinderCarouselProps = {
  items: CylinderItem[];
  /** Called when the front card is tapped (or Enter is pressed on it). */
  onSelect: (index: number) => void;
  /** Card shape, width over height. */
  aspect?: number;
  /** Space between cards around the cylinder, in pixels. */
  gap?: number;
  /** Seconds between automatic turns, until the first touch; 0 turns them off. */
  interval?: number;
  /** How far the cylinder leans towards you, in degrees. */
  tilt?: number;
  label: string;
  /** Sets the height of the stage; the cards size themselves to it. */
  stageClassName?: string;
  className?: string;
};

/** Wraps an angle in degrees into -180..180. */
const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;

/**
 * Cards round a cylinder in CSS 3D. Swipe to spin (it carries the throw and settles on the nearest card),
 * tap a side card to bring it round, tap the front card to open it. It turns by itself only until the
 * first touch, so a card never moves away from under the finger. Vertical swipes still scroll the page.
 */
export function CylinderCarousel({
  items,
  onSelect,
  aspect = 0.8,
  gap = 20,
  interval = 4,
  tilt = -5,
  label,
  stageClassName,
  className,
}: CylinderCarouselProps) {
  const host = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const spinTo = useRef<(index: number) => void>(() => {});
  /** True right after a drag, so the click that ends it opens nothing. */
  const dragged = useRef(false);
  const n = items.length;
  const step = 360 / n;
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [active, setActive] = useState(0);

  // Card size: a share of the width, capped so the front card (lifted) fits the height.
  const share = box.w < 640 ? 0.6 : box.w < 1024 ? 0.42 : 0.28;
  const cardW = Math.round(Math.max(150, Math.min(box.w * share, box.h * 0.76 * aspect)));
  const cardH = Math.round(cardW / aspect);
  // The radius at which the cards, plus the gaps, go exactly once round.
  const radius = Math.round((cardW + gap) / 2 / Math.tan(Math.PI / n));
  const camera = Math.round(Math.max(radius * 2.3, cardW * 3.2));
  const lift = Math.round(cardW * 0.2);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    setBox({ w: el.clientWidth, h: el.clientHeight });
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = host.current;
    const drum = ring.current;
    if (!el || !drum || !box.w) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const faces = [...drum.children] as HTMLElement[];
    const shades = faces.map((f) => f.querySelector<HTMLElement>("[data-shade]"));

    // Angle of the drum in degrees; card i faces front when angle = -i * step.
    let angle = -active * step;
    let target = angle;
    let velocity = 0;
    let drag: { id: number; x: number; y: number; angle: number; moved: boolean; t: number; lastX: number } | null = null;
    let visible = false;
    let touched = false;
    let raf = 0;
    let running = false;
    let last = 0;
    let timer = 0;
    let shown = active;
    const degPerPx = 180 / (Math.PI * radius);
    // The tilt swings the front card down; this brings it back to the middle of the stage.
    const rise = (radius + lift) * Math.sin((tilt * Math.PI) / 180);

    const draw = () => {
      drum.style.transform = `translateY(${rise}px) translateZ(${-radius}px) rotateX(${tilt}deg) rotateY(${angle}deg)`;
      faces.forEach((f, i) => {
        const d = wrap(i * step + angle);
        const facing = Math.cos((d * Math.PI) / 180);
        // 1 for the card dead centre, falling to 0 one card away.
        const front = Math.max(0, 1 - Math.abs(d) / step);
        const ease = front * front * (3 - 2 * front);
        f.style.transform = `rotateY(${i * step}deg) translateZ(${radius + lift * ease}px) scale(${1 + 0.08 * ease})`;
        // Cards seen almost edge-on would be thin slivers: fade them out first.
        const seen = Math.max(0, Math.min(1, (facing - 0.35) / 0.3));
        f.style.opacity = String(seen);
        f.style.visibility = seen > 0 ? "visible" : "hidden";
        const s = shades[i];
        if (s) s.style.opacity = String(Math.min(0.4, (1 - facing) * 0.4 + (1 - ease) * 0.06));
      });
      const i = ((Math.round(-angle / step) % n) + n) % n;
      if (i !== shown) {
        // Keyboard focus follows the front card.
        const follow = faces[shown] === document.activeElement;
        shown = i;
        setActive(i);
        if (follow) faces[i].focus({ preventScroll: true });
      }
    };

    // Automatic turns: one card on while idle, in view and never touched.
    const schedule = () => {
      window.clearTimeout(timer);
      if (still || !interval || !visible || touched) return;
      timer = window.setTimeout(() => go(Math.round(target / step) * step - step), interval * 1000);
    };
    const stopAuto = () => {
      touched = true;
      window.clearTimeout(timer);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      if (!drag?.moved) {
        if (still) {
          angle = target;
          velocity = 0;
        } else {
          // A critically damped spring towards the snapped angle: no overshoot, about half a second.
          const k = 110;
          velocity += (k * (target - angle) - 2 * Math.sqrt(k) * velocity) * dt;
          angle += velocity * dt;
        }
      }
      const settled = !drag?.moved && Math.abs(target - angle) < 0.02 && Math.abs(velocity) < 0.05;
      if (settled) {
        angle = target;
        velocity = 0;
      }
      draw();
      if (!visible || settled) {
        running = false;
        schedule();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (running || !visible) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const go = (to: number) => {
      target = to;
      window.clearTimeout(timer);
      wake();
    };
    // The short way round.
    spinTo.current = (i) => {
      stopAuto();
      go(target - wrap(i * step + target));
    };

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      stopAuto();
      dragged.current = false;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, angle, moved: false, t: performance.now(), lastX: e.clientX };
    };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 6) return;
        // A mostly vertical swipe on touch is a page scroll, not a spin.
        if (e.pointerType !== "mouse" && Math.abs(e.clientY - drag.y) > Math.abs(dx)) {
          drag = null;
          return;
        }
        drag.moved = true;
        drag.angle = angle;
        drag.x = e.clientX;
        drag.lastX = e.clientX;
        velocity = 0;
        dragged.current = true;
        el.setPointerCapture(e.pointerId);
        return;
      }
      const now = performance.now();
      const dt = Math.max(0.008, (now - drag.t) / 1000);
      // Smoothed release speed, in degrees a second.
      velocity = velocity * 0.6 + (((e.clientX - drag.lastX) * degPerPx) / dt) * 0.4;
      drag.lastX = e.clientX;
      drag.t = now;
      angle = drag.angle + dx * degPerPx;
      target = angle;
      wake();
    };
    // Also runs when the browser takes the gesture to scroll the page (pointercancel).
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { moved, t } = drag;
      drag = null;
      if (!moved) return;
      // A finger that stopped before letting go has no throw left.
      velocity = performance.now() - t > 90 ? 0 : Math.max(-720, Math.min(720, velocity));
      go(Math.round((angle + velocity * 0.32) / step) * step);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      dragged.current = false;
      stopAuto();
      go(Math.round(target / step) * step + (e.key === "ArrowRight" ? -step : step));
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("keydown", key);
    el.addEventListener("focusin", stopAuto);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) wake();
      else window.clearTimeout(timer);
    });
    io.observe(el);
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("keydown", key);
      el.removeEventListener("focusin", stopAuto);
    };
    // `active` seeds the angle only when the geometry changes, so it is left out on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [box.w, box.h, radius, step, n, tilt, lift, interval]);

  return (
    <section aria-roledescription="carrossel" aria-label={label} className={className}>
      <div
        ref={host}
        style={{ perspective: camera, perspectiveOrigin: "50% 50%" }}
        className={cn("relative grid cursor-grab touch-pan-y select-none place-items-center overflow-hidden active:cursor-grabbing", stageClassName)}
      >
        <div
          ref={ring}
          // The drum's transform is written by the frame loop only; until the box is measured it stays hidden.
          style={{ width: cardW, height: cardH, transformStyle: "preserve-3d", display: box.w ? undefined : "none" }}
          className="relative"
        >
          {items.map((it, i) => (
            <button
              key={it.id}
              type="button"
              tabIndex={i === active ? 0 : -1}
              aria-hidden={i !== active}
              aria-label={`Abrir ${it.title}`}
              onClick={(e) => {
                // detail 0 = keyboard or screen reader, never the end of a drag.
                if (dragged.current && e.detail !== 0) return;
                if (i === active) onSelect(i);
                else spinTo.current(i);
              }}
              className="absolute inset-0 rounded-[28px] outline-none [backface-visibility:hidden] focus-visible:ring-4 focus-visible:ring-ring"
            >
              {it.card}
              <span data-shade aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[28px] bg-black opacity-0" />
            </button>
          ))}
        </div>
      </div>
      <div className="mx-auto flex max-w-md px-2">
        {items.map((it, i) => (
          <button
            key={it.id}
            type="button"
            aria-label={`Mostrar ${it.title}`}
            aria-current={i === active}
            onClick={() => spinTo.current(i)}
            className={cn(
              "flex h-11 min-w-0 flex-1 items-center justify-center rounded-full transition-[transform,opacity] duration-300 motion-reduce:transition-none",
              i === active ? "scale-125" : "opacity-55",
            )}
          >
            {it.thumb}
          </button>
        ))}
      </div>
    </section>
  );
}
