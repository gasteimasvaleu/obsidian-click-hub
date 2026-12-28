import type { ReactNode } from "react";
import { BubbleTitleText } from "@/components/ui/bubble-title-text";

interface GameEndCardProps {
  title: string;
  picture: ReactNode;
  message: string;
  verse?: string;
  points?: number;
  /** Buttons. */
  children: ReactNode;
}

/** Card over the game with the lesson, the verse and what to do next. */
export function GameEndCard({ title, picture, message, verse, points, children }: GameEndCardProps) {
  return (
    <div className="absolute inset-0 z-20 flex animate-fade-in items-center justify-center overflow-y-auto bg-[#2a0f5e]/45 p-5 backdrop-blur-[3px]">
      <div role="dialog" aria-label={title} className="w-full max-w-sm animate-scale-in">
        <div className="glow-card glow-user relative z-[2] rounded-3xl px-4 py-3 text-center text-feature-foreground">
          <h2 className="bubble-title relative text-center"><BubbleTitleText text={title} /></h2>
        </div>
        <div className="-mt-4 flex flex-col items-center gap-3 rounded-b-[28px] bg-card px-5 pb-5 pt-8 text-center shadow-2xl">
          {picture}
          <p className="text-base font-bold leading-snug text-foreground">{message}</p>
          {verse && <p className="text-sm text-muted-foreground">{verse}</p>}
          {!!points && <p className="gold-pill rounded-full px-4 py-1.5 text-sm font-extrabold">+{points} pontos</p>}
          <div className="mt-1 flex w-full flex-col gap-2.5">{children}</div>
        </div>
      </div>
    </div>
  );
}
