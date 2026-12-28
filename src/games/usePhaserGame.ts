import { useEffect, useRef, useState } from "react";
import type { GameHandle } from "./core/createGame";

/**
 * Runs a Phaser game inside the returned `hostRef` while `start` is set, and ends it when it changes or the
 * page closes. Phaser itself is only downloaded here, by the dynamic import inside `start`.
 */
export function usePhaserGame<H extends GameHandle>(start: ((host: HTMLElement) => Promise<H>) | null) {
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<H | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !start) return;
    let cancelled = false;
    setState("loading");
    // Each run gets its own element: React may run the effect twice, and two games must not share one.
    const element = document.createElement("div");
    element.style.cssText = "position:absolute;inset:0;touch-action:none";
    host.appendChild(element);
    start(element)
      .then((handle) => {
        if (cancelled) return handle.destroy();
        handleRef.current = handle;
        setState("ready");
      })
      .catch((error) => {
        console.error("Erro ao abrir o jogo:", error);
        if (!cancelled) setState("error");
      });
    return () => {
      cancelled = true;
      handleRef.current?.destroy();
      handleRef.current = null;
      element.remove();
    };
  }, [start]);

  return { hostRef, handleRef, state };
}

export const prefersReducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
