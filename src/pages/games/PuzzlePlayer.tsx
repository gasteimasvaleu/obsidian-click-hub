import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowNavButton } from "@/components/plataforma/BackArrowButton";
import { FuturisticNavbar } from "@/components/FuturisticNavbar";
import { GameBar, GameScreen, gameButton } from "@/components/games/GameScreen";
import { GameEndCard } from "@/components/games/GameEndCard";
import { GameLoadError } from "@/components/games/GameLoadError";
import { GameOptions } from "@/components/games/GameOptions";
import { GlassCard } from "@/components/GlassCard";
import { Icon3D } from "@/components/Icon3D";
import { PageContainer } from "@/components/layout/Page";
import { GamePlayerSkeleton } from "@/components/skeletons/GamePlayerSkeleton";
import { BubbleTitleText } from "@/components/ui/bubble-title-text";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { appGame } from "@/games/catalog";
import { loadImage } from "@/games/core/loadImage";
import { sfx } from "@/games/core/sfx";
import { PIECE_OPTIONS } from "@/games/puzzle/pieces";
import { bibleScenes, withPictures, type PuzzleSceneInfo } from "@/games/puzzle/scenes";
import { prefersReducedMotion, usePhaserGame } from "@/games/usePhaserGame";
import { useUserProgress } from "@/hooks/useUserProgress";
import { supabase } from "@/integrations/supabase/client";
import { fireCompleteConfetti } from "@/lib/confetti";

/** Points by number of pieces. */
const POINTS: Record<number, number> = { 9: 15, 16: 25, 25: 40 };

interface PuzzleData {
  title: string;
  scenes: PuzzleSceneInfo[];
}

async function loadPuzzle(id: string | undefined): Promise<PuzzleData> {
  const bible = { title: appGame("cenas-da-biblia").title, scenes: bibleScenes() };
  if (appGame(id)) return bible;
  const { data, error } = await supabase.from("games").select("title, content_json").eq("id", id).single();
  if (error) throw error;
  const { scenes } = data.content_json as unknown as { scenes: { title: string; verse: string }[] };
  const ready = withPictures(scenes);
  // A puzzle from the admin area whose pictures are not in the app yet opens the Bible scenes instead.
  return ready.length ? { title: data.title, scenes: ready } : bible;
}

export default function PuzzlePlayer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addActivity } = useUserProgress();
  const [puzzle, setPuzzle] = useState<PuzzleData | null>(null);
  const [failed, setFailed] = useState(false);
  const [pieces, setPieces] = useState<number>(PIECE_OPTIONS[0].value);
  const [current, setCurrent] = useState<number | null>(null);
  const [finished, setFinished] = useState<Set<number>>(new Set());

  useEffect(() => {
    setPuzzle(null);
    loadPuzzle(id).then(setPuzzle).catch((error) => {
      console.error("Erro ao carregar jogo:", error);
      setFailed(true);
    });
  }, [id]);

  const open = (index: number) => {
    sfx.unlock();
    setCurrent(index);
  };

  if (failed) return <GameLoadError />;
  if (!puzzle) return <GamePlayerSkeleton />;

  if (current !== null) {
    const scene = puzzle.scenes[current];
    const next = (current + 1) % puzzle.scenes.length;
    return (
      <PuzzleBoard
        key={`${current}-${pieces}`}
        scene={scene}
        pieces={pieces}
        hasNext={next !== current}
        onNext={() => open(next)}
        onLeave={() => setCurrent(null)}
        onDone={() => {
          setFinished((done) => new Set(done).add(current));
          fireCompleteConfetti();
          if (user) addActivity("game_completed", appGame(id) ? null : id, `Quebra-cabeça: ${scene.title}`, POINTS[pieces]);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <FuturisticNavbar />
      <PageContainer>
        <div className="mx-auto max-w-3xl space-y-5">
          <div>
            <div className="glow-card glow-user relative z-[2] rounded-3xl px-4 py-3 text-feature-foreground">
              <h1 className="bubble-title relative"><BubbleTitleText text={puzzle.title} /></h1>
            </div>
            <GlassCard className="-mt-4 rounded-t-none pt-7">
              <p className="mb-3 text-sm text-muted-foreground">Escolha quantas peças e toque na cena que quer montar.</p>
              <GameOptions label="Quantidade de peças" options={PIECE_OPTIONS} value={pieces} onChange={setPieces} />
            </GlassCard>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {puzzle.scenes.map((scene, index) => (
              <button
                key={scene.title}
                type="button"
                onClick={() => open(index)}
                className="relative flex flex-col overflow-hidden rounded-3xl bg-card text-left shadow-lg ring-1 ring-border transition-transform active:scale-[0.97]"
              >
                <img src={scene.image} alt="" loading="lazy" className="aspect-square w-full object-cover" />
                <span className="block px-3 pb-3 pt-2">
                  <span className="block text-sm font-bold leading-tight text-foreground">{scene.title}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{scene.verse}</span>
                </span>
                {finished.has(index) && <Icon3D name="aviso-certo" className="absolute right-2 top-2 size-9 drop-shadow-lg" />}
              </button>
            ))}
          </div>
          <ArrowNavButton direction="left" label="Voltar aos Jogos" onClick={() => navigate("/games")} />
        </div>
      </PageContainer>
    </div>
  );
}

interface PuzzleBoardProps {
  scene: PuzzleSceneInfo;
  pieces: number;
  hasNext: boolean;
  onNext: () => void;
  onLeave: () => void;
  onDone: () => void;
}

function PuzzleBoard({ scene, pieces, hasNext, onNext, onLeave, onDone }: PuzzleBoardProps) {
  const [placed, setPlaced] = useState(0);
  const [done, setDone] = useState(false);
  const finish = () => {
    setDone(true);
    onDone();
  };
  const finishRef = useRef(finish);
  finishRef.current = finish;

  const start = useCallback(async (host: HTMLElement) => {
    const [{ startPuzzle }, image] = await Promise.all([import("@/games/puzzle/PuzzleScene"), loadImage(scene.image)]);
    return startPuzzle(host, {
      image,
      pieces,
      reducedMotion: prefersReducedMotion(),
      onProgress: setPlaced,
      onDone: () => finishRef.current(),
    });
  }, [scene.image, pieces]);
  const { hostRef, handleRef, state } = usePhaserGame(start);

  return (
    <GameScreen
      title={scene.title}
      onBack={onLeave}
      status={<GameBar value={placed / pieces} label={`${placed}/${pieces}`} />}
      actions={
        <button type="button" aria-label="Ver a imagem pronta" className={gameButton} onClick={() => handleRef.current?.peek()}>
          <Icon3D name="login-ver-senha" loading="eager" className="size-7" />
        </button>
      }
    >
      <div ref={hostRef} className="relative mb-[env(safe-area-inset-bottom)] min-h-0 flex-1" />
      {state === "error" && (
        <GameEndCard title="Ops!" picture={<Icon3D name="aviso-atencao" className="size-20" />} message="O quebra-cabeça não abriu. Tente de novo.">
          <ArrowNavButton direction="left" label="Voltar às cenas" onClick={onLeave} />
        </GameEndCard>
      )}
      {done && (
        <GameEndCard
          title="Você conseguiu!"
          picture={<img src={scene.image} alt="" className="w-44 rounded-3xl shadow-lg" />}
          message={scene.lesson || scene.title}
          verse={scene.verse}
          points={POINTS[pieces]}
        >
          {hasNext && <Button size="lg" className="w-full rounded-2xl text-base font-bold" onClick={onNext}>Próxima cena</Button>}
          <ArrowNavButton direction="left" label="Voltar às cenas" onClick={onLeave} />
        </GameEndCard>
      )}
    </GameScreen>
  );
}
