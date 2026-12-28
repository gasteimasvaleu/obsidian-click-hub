import { useState, type ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { Icon3D } from "@/components/Icon3D";
import { sfx } from "@/games/core/sfx";
import { cn } from "@/lib/utils";

export const gameButton =
  "flex size-11 shrink-0 items-center justify-center rounded-full bg-white/85 shadow-[0_4px_14px_-4px_rgba(60,20,120,0.45)] ring-1 ring-white transition-transform active:scale-90";

interface GameScreenProps {
  title: string;
  /** Beside the title: progress, hearts. */
  status?: ReactNode;
  /** Extra round buttons, before the sound one. */
  actions?: ReactNode;
  onBack: () => void;
  className?: string;
  children: ReactNode;
}

/** Full-screen game: covers the bottom menu, so nothing is touched by accident while playing. */
export function GameScreen({ title, status, actions, onBack, className, children }: GameScreenProps) {
  const [sound, setSound] = useState(sfx.enabled);
  return (
    <div className={cn("fixed inset-0 z-[80] flex select-none flex-col overflow-hidden overscroll-none bg-gradient-to-b from-[#e9e2ff] via-[#f3efff] to-[#dfe9ff]", className)}>
      <header data-game-header className="relative z-10 flex items-center gap-2 px-3 pb-2 max-[359px]:gap-1.5 max-[359px]:px-2 pt-[calc(env(safe-area-inset-top)+0.6rem)]">
        <button type="button" onClick={onBack} aria-label="Sair do jogo" className={cn(gameButton, "text-primary")}>
          <ChevronLeft className="size-6" strokeWidth={3} />
        </button>
        <div className="min-w-0 flex-1 rounded-[22px] bg-white/85 px-3.5 py-1.5 max-[359px]:px-3 shadow-[0_4px_14px_-6px_rgba(60,20,120,0.45)] ring-1 ring-white">
          <h1 className="truncate text-sm font-extrabold leading-tight text-primary">{title}</h1>
          {status}
        </div>
        {actions}
        <button
          type="button"
          onClick={() => { sfx.setEnabled(!sound); setSound(!sound); }}
          aria-label={sound ? "Desligar o som" : "Ligar o som"}
          className={gameButton}
        >
          <Icon3D name={sound ? "som-ligado" : "som-desligado"} loading="eager" className="size-7" />
        </button>
      </header>
      {children}
    </div>
  );
}

/** Thin bar with rounded ends, used in the game header. */
export function GameBar({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-primary/15">
        <div className="h-full rounded-full bg-gradient-to-r from-[#ffc933] to-[#ff9f1c] transition-[width] duration-300" style={{ width: `${Math.round(value * 100)}%` }} />
      </div>
      <span className="shrink-0 text-[11px] font-bold tabular-nums text-muted-foreground">{label}</span>
    </div>
  );
}
