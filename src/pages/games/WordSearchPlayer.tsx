import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Check } from "lucide-react";
import { GameEndCard } from "@/components/games/GameEndCard";
import { GameLoadError } from "@/components/games/GameLoadError";
import { GameOptions } from "@/components/games/GameOptions";
import { GameBar, gameButton, GameScreen } from "@/components/games/GameScreen";
import { WordSearchBoard, type FoundWord } from "@/components/games/WordSearchBoard";
import { Icon3D } from "@/components/Icon3D";
import { ArrowNavButton } from "@/components/plataforma/BackArrowButton";
import { GamePlayerSkeleton } from "@/components/skeletons/GamePlayerSkeleton";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { sfx } from "@/games/core/sfx";
import { lessonFor, shortTitle } from "@/games/lessons";
import { useGameContent } from "@/games/useGameContent";
import { buildWordSearch, LEVELS, type Cell, type WordSearch } from "@/games/wordsearch/wordsearch";
import { useUserProgress } from "@/hooks/useUserProgress";
import { fireCompleteConfetti } from "@/lib/confetti";

interface WordSearchContent {
  words: string[];
  hints?: Record<string, string>;
}

export default function WordSearchPlayer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addActivity } = useUserProgress();
  const { game, failed } = useGameContent<WordSearchContent>(id);

  const [size, setSize] = useState<number>(LEVELS[0].value);
  const [phase, setPhase] = useState<"intro" | "playing" | "end">("intro");
  const [puzzle, setPuzzle] = useState<WordSearch | null>(null);
  const [points, setPoints] = useState(0);
  const [found, setFound] = useState<FoundWord[]>([]);
  const [hint, setHint] = useState<Cell | null>(null);

  if (failed) return <GameLoadError />;
  if (!game) return <GamePlayerSkeleton />;

  const hints = Object.fromEntries(Object.entries(game.content.hints ?? {}).map(([word, text]) => [word.toUpperCase(), text]));
  const lesson = lessonFor(game.title);
  const leave = () => navigate("/games");

  const play = () => {
    sfx.unlock();
    const level = LEVELS.find((option) => option.value === size);
    setPuzzle(buildWordSearch(game.content.words, level));
    setPoints(level.points);
    setFound([]);
    setHint(null);
    setPhase("playing");
  };

  const find = (word: FoundWord) => {
    const all = [...found, word];
    setFound(all);
    setHint(null);
    const done = all.length === puzzle.words.length;
    sfx.play(done ? "win" : "golden");
    if (!done) return;
    window.setTimeout(() => {
      setPhase("end");
      fireCompleteConfetti();
      if (user) addActivity("game_completed", id, game.title, points);
    }, 1500);
  };

  const showHint = () => {
    const missing = puzzle.words.find((word) => !found.some((other) => other.word === word));
    if (missing) setHint(missing.cells[0]);
  };

  const last = found.at(-1);
  const options = <GameOptions label="Tamanho" options={LEVELS} value={size} onChange={setSize} />;

  return (
    <GameScreen
      title={shortTitle(game.title)}
      onBack={leave}
      status={puzzle && <GameBar value={found.length / puzzle.words.length} label={`${found.length}/${puzzle.words.length}`} />}
      actions={phase === "playing" && (
        <button type="button" onClick={showHint} aria-label="Dica: mostrar onde começa uma palavra" className={gameButton}>
          <Icon3D name="acao-dica" loading="eager" className="size-7" />
        </button>
      )}
    >
      {puzzle && (
        <div className="word-search-layout min-h-0 flex-1 px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]">
          <div className="word-search-board rounded-[26px] bg-white/90 p-2 shadow-lg ring-1 ring-white">
            <WordSearchBoard puzzle={puzzle} found={found} hint={hint} onFind={find} />
          </div>
          <div className="flex min-h-0 flex-col gap-2.5">
            <p aria-live="polite" className="flex min-h-[2.6rem] shrink-0 items-center justify-center text-center text-[13px] leading-snug text-foreground md:text-lg">
              {last ? (
                <span key={last.word.letters} className="animate-fade-in"><strong style={{ color: last.color }}>{last.word.label}</strong>{hints[last.word.label] && `: ${hints[last.word.label]}`}</span>
              ) : (
                <strong className="text-primary">Passe o dedo sobre as letras da palavra</strong>
              )}
            </p>
            <ul aria-label="Palavras para encontrar" className="flex min-h-0 flex-wrap content-start justify-center gap-1.5 overflow-y-auto">
              {puzzle.words.map((word) => {
                const match = found.find((other) => other.word === word);
                return (
                  <li
                    key={word.letters}
                    className="flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-extrabold shadow-sm transition-colors duration-300 min-[380px]:px-3 min-[380px]:py-1 min-[380px]:text-[15px] md:px-4 md:py-2 md:text-base"
                    style={match ? { backgroundColor: match.color, color: "#fff" } : { backgroundColor: "#fff", color: "#3b1579" }}
                  >
                    {match && <Check className="size-3.5" strokeWidth={4} aria-label="Encontrada" />}
                    {word.label}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {phase === "intro" && (
        <GameEndCard title={game.title} picture={<Icon3D name="jogo-caca-palavras" loading="eager" className="size-24" />} message="Ache as palavras escondidas e passe o dedo por cima delas.">
          {options}
          <Button size="lg" className="w-full rounded-2xl text-base font-bold" onClick={play}>Começar</Button>
        </GameEndCard>
      )}
      {phase === "end" && (
        <GameEndCard title="Você conseguiu!" picture={<Icon3D name="perfil-trofeu" loading="eager" className="size-20" />} message={lesson.message} verse={lesson.verse} points={points}>
          {options}
          <Button size="lg" className="w-full rounded-2xl text-base font-bold" onClick={play}>Jogar de novo</Button>
          <ArrowNavButton direction="left" label="Voltar aos Jogos" onClick={leave} />
        </GameEndCard>
      )}
    </GameScreen>
  );
}
