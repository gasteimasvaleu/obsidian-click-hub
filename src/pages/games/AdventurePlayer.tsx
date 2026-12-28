import { useCallback, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { GameEndCard } from "@/components/games/GameEndCard";
import { GameBar, GameScreen } from "@/components/games/GameScreen";
import { Icon3D } from "@/components/Icon3D";
import { ArrowNavButton } from "@/components/plataforma/BackArrowButton";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { ADVENTURES } from "@/games/adventures";
import type { Progress } from "@/games/core/adventure";
import { gamePicture } from "@/games/core/art";
import { sfx } from "@/games/core/sfx";
import { prefersReducedMotion, usePhaserGame } from "@/games/usePhaserGame";
import { useUserProgress } from "@/hooks/useUserProgress";
import { fireCompleteConfetti } from "@/lib/confetti";
import { cn } from "@/lib/utils";

/** Page of every adventure game: how to play, the game with its header, and the end with the verse. */
export default function AdventurePlayer() {
  const { id } = useParams();
  const game = ADVENTURES[id];
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addActivity } = useUserProgress();
  const [phase, setPhase] = useState<"intro" | "playing" | "end">("intro");
  const [progress, setProgress] = useState<Progress | null>(null);
  const [round, setRound] = useState(0);

  const finish = (last: Progress) => {
    setPhase("end");
    if (last.status !== "won") return;
    fireCompleteConfetti();
    if (user) addActivity("game_completed", null, game.title, last.points);
  };
  // The game starts once per round and must always call the latest version.
  const finishRef = useRef(finish);
  finishRef.current = finish;

  const start = useCallback((host: HTMLElement) => game.start(host, {
    reducedMotion: prefersReducedMotion(),
    top: () => document.querySelector<HTMLElement>("[data-game-header]")?.offsetHeight ?? 0,
    onChange: setProgress,
    onEnd: (last) => finishRef.current(last),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new round starts a new game
  }), [game, round]);
  const { hostRef, state } = usePhaserGame(phase === "intro" ? null : start);

  const play = () => {
    sfx.unlock();
    setProgress(null);
    setRound((n) => n + 1);
    setPhase("playing");
  };
  const leave = () => navigate("/games");

  const playing = phase === "playing" ? progress : null;
  const ending = phase === "end" && (progress.status === "won" ? game.win : game.lose);

  return (
    <GameScreen
      title={playing?.title ?? game.title}
      onBack={leave}
      className="bg-[#8ccbf6] bg-none"
      status={playing && <GameBar value={playing.done / playing.total} label={playing.label ?? `${playing.done}/${playing.total}`} />}
      actions={playing && game.hearts > 0 && (
        <div role="img" aria-label={`${playing.hearts} de ${game.hearts} corações`} className="flex h-11 items-center rounded-full bg-white/85 px-2 shadow-[0_4px_14px_-4px_rgba(60,20,120,0.45)] ring-1 ring-white">
          {Array.from({ length: game.hearts }, (_, i) => (
            <Icon3D key={i} name="acao-curtir" loading="eager" className={cn("size-6 max-[359px]:size-5", i >= playing.hearts && "opacity-20 grayscale")} />
          ))}
        </div>
      )}
    >
      {/* Stays behind the game: fills the sides of the upright ones and the edges when the screen shakes. */}
      <img src={gamePicture(game.background)} alt="" className={cn("absolute inset-0 h-full w-full object-cover", phase !== "intro" && game.upright && "scale-110 blur-xl")} />
      <div ref={hostRef} className={cn("absolute inset-y-0 left-1/2 w-full -translate-x-1/2", game.upright && "max-w-[80dvh]")} />

      {playing && state === "ready" && (
        <div key={playing.banner.title} aria-live="polite" className="mana-day pointer-events-none absolute inset-x-6 top-[34%] z-10 text-center">
          <p className="text-4xl font-black max-[359px]:text-[1.7rem] text-white [text-shadow:0_3px_0_#5b21b6,0_6px_18px_rgba(60,20,120,0.55)]">{playing.banner.title}</p>
          <p className="mt-1 text-lg font-extrabold text-white [text-shadow:0_2px_0_#5b21b6,0_4px_12px_rgba(60,20,120,0.55)]">{playing.banner.text}</p>
        </div>
      )}
      {state === "error" && phase === "playing" && (
        <GameEndCard title="Ops!" picture={<Icon3D name="aviso-atencao" className="size-20" />} message="O jogo não abriu. Vamos tentar de novo?">
          <Button size="lg" className="w-full rounded-2xl font-bold" onClick={play}>Tentar de novo</Button>
        </GameEndCard>
      )}

      {phase === "intro" && (
        <GameEndCard title={game.title} picture={<img src={gamePicture(game.picture)} alt="" className="h-28 object-contain" />} message={game.message}>
          <ul className="grid grid-cols-3 gap-2 pb-1">
            {game.steps.map(({ image, text }) => (
              <li key={image} className="flex flex-col items-center gap-1.5 rounded-2xl bg-primary/5 px-1.5 py-2.5 text-xs font-semibold leading-tight text-foreground">
                <img src={gamePicture(image)} alt="" className="size-12 object-contain" />
                {text}
              </li>
            ))}
          </ul>
          <Button size="lg" className="w-full rounded-2xl text-base font-bold" onClick={play}>Começar</Button>
        </GameEndCard>
      )}
      {ending && (
        <GameEndCard
          title={ending.title}
          picture={<img src={gamePicture(ending.picture)} alt="" className="h-28 object-contain" />}
          message={ending.message}
          verse={ending.verse}
          points={progress.points}
        >
          <Button size="lg" className="w-full rounded-2xl text-base font-bold" onClick={play}>{progress.status === "won" ? "Jogar de novo" : "Tentar de novo"}</Button>
          <ArrowNavButton direction="left" label="Voltar aos Jogos" onClick={leave} />
        </GameEndCard>
      )}
    </GameScreen>
  );
}
