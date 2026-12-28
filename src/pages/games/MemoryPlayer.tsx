import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { GameEndCard } from "@/components/games/GameEndCard";
import { GameLoadError } from "@/components/games/GameLoadError";
import { GameOptions } from "@/components/games/GameOptions";
import { GameBar, GameScreen } from "@/components/games/GameScreen";
import { MemoryBoard } from "@/components/games/MemoryBoard";
import { Icon3D } from "@/components/Icon3D";
import { ArrowNavButton } from "@/components/plataforma/BackArrowButton";
import { GamePlayerSkeleton } from "@/components/skeletons/GamePlayerSkeleton";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { appGame } from "@/games/catalog";
import { sfx } from "@/games/core/sfx";
import { lessonFor, shortTitle } from "@/games/lessons";
import { deal, memoryPoints, PAIR_OPTIONS, pairsFromAdmin, saintPairs, type MemoryPair } from "@/games/memory/memory";
import { useGameContent } from "@/games/useGameContent";
import { useUserProgress } from "@/hooks/useUserProgress";
import { fireCompleteConfetti } from "@/lib/confetti";

const SAINTS_LESSON = { message: "Os santos são amigos de Jesus e nossos amigos também!", verse: "“Sede santos, porque eu sou santo.” (1 Pedro 1,16)" };

export default function MemoryPlayer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addActivity } = useUserProgress();
  const local = appGame(id);
  const { game, failed } = useGameContent<{ pairs: { card1: string; card2: string }[] }>(local ? null : id);
  const title = local?.title ?? game?.title ?? "";
  const deck = useMemo(() => (local ? saintPairs() : pairsFromAdmin(game?.content.pairs ?? [])), [local, game]);

  const [size, setSize] = useState<number>(PAIR_OPTIONS[0].value);
  const [phase, setPhase] = useState<"intro" | "playing" | "end">("intro");
  const [round, setRound] = useState<{ number: number } & ReturnType<typeof deal>>({ number: 0, pairs: [], cards: [] });
  const [found, setFound] = useState(0);
  const [last, setLast] = useState<MemoryPair | null>(null);
  const [attempts, setAttempts] = useState(0);

  const leave = () => navigate("/games");
  const play = () => {
    sfx.unlock();
    setRound({ number: round.number + 1, ...deal(deck, size) });
    setFound(0);
    setLast(null);
    setPhase("playing");
  };
  const finish = (total: number) => {
    setAttempts(total);
    setPhase("end");
    fireCompleteConfetti();
    if (user) addActivity("game_completed", local ? null : id, title, memoryPoints(round.pairs.length, total));
  };

  if (failed) return <GameLoadError />;
  if (!local && !game) return <GamePlayerSkeleton />;

  const total = round.pairs.length;
  const lesson = local ? SAINTS_LESSON : lessonFor(title);
  const options = <GameOptions label="Quantidade de pares" options={PAIR_OPTIONS.filter((option) => option.value <= deck.length)} value={size} onChange={setSize} />;

  return (
    <GameScreen title={shortTitle(title)} onBack={leave} status={phase !== "intro" && <GameBar value={found / total} label={`${found}/${total}`} />}>
      {phase !== "intro" && (
        <>
          <MemoryBoard
            key={round.number}
            pairs={round.pairs}
            cards={round.cards}
            onMatch={(pair, count) => { setLast(pair); setFound(count); }}
            onDone={finish}
          />
          <div aria-live="polite" className="mx-3 mb-[calc(env(safe-area-inset-bottom)+0.75rem)] mt-2 flex h-[100px] shrink-0 items-center justify-center">
            {last ? (
              <div key={last.name} className="flex max-h-full w-full max-w-xl animate-scale-in items-center gap-2.5 overflow-hidden rounded-3xl bg-white/90 p-2.5 pr-4 shadow-lg ring-1 ring-white">
                {last.image ? <img src={last.image} alt="" className="size-14 shrink-0 rounded-2xl bg-primary/5 object-contain" /> : <Icon3D name="aviso-certo" loading="eager" className="size-11" />}
                <p className="min-w-0 text-[13px] leading-[1.3] text-foreground md:text-base md:leading-snug"><strong className="block text-sm text-primary md:text-base">{last.name}</strong><span className="line-clamp-4">{last.text}</span></p>
              </div>
            ) : (
              <p className="text-sm font-bold text-primary">Toque nas cartas e ache os pares!</p>
            )}
          </div>
        </>
      )}

      {phase === "intro" && (
        <GameEndCard title={title} picture={<Icon3D name="jogo-memoria" loading="eager" className="size-24" />} message="Vire duas cartas de cada vez e ache os pares iguais.">
          {options}
          <Button size="lg" className="w-full rounded-2xl text-base font-bold" onClick={play}>Começar</Button>
        </GameEndCard>
      )}
      {phase === "end" && (
        <GameEndCard
          title="Você conseguiu!"
          picture={<Icon3D name="perfil-trofeu" loading="eager" className="size-20" />}
          message={lesson.message}
          verse={lesson.verse}
          points={memoryPoints(total, attempts)}
        >
          <p className="text-sm text-muted-foreground">{total} pares em {attempts} tentativas</p>
          {options}
          <Button size="lg" className="w-full rounded-2xl text-base font-bold" onClick={play}>Jogar de novo</Button>
          <ArrowNavButton direction="left" label="Voltar aos Jogos" onClick={leave} />
        </GameEndCard>
      )}
    </GameScreen>
  );
}
