import { ArrowNavButton } from "@/components/plataforma/BackArrowButton";
import { PageContainer } from "@/components/layout/Page";
import { lazy, Suspense, useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { FuturisticNavbar } from "@/components/FuturisticNavbar";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { GamePlayerSkeleton } from "@/components/skeletons/GamePlayerSkeleton";
import QuizPlayer from "./QuizPlayer";
import MemoryPlayer from "./MemoryPlayer";
import WordSearchPlayer from "./WordSearchPlayer";
import PuzzlePlayer from "./PuzzlePlayer";
import { appGame } from "@/games/catalog";

const AdventurePlayer = lazy(() => import("./AdventurePlayer"));

export default function GamePlayer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [gameType, setGameType] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    loadGameType();
  }, [id]);

  const loadGameType = async () => {
    const local = appGame(id);
    if (local) {
      setGameType(local.type);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("games")
        .select("type")
        .eq("id", id)
        .single();

      if (error) throw error;
      if (!data) throw new Error("Jogo não encontrado");

      setGameType(data.type);
    } catch (error) {
      console.error("Erro ao carregar tipo do jogo:", error);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <GamePlayerSkeleton />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-background/80">
        <FuturisticNavbar />
        <PageContainer>
          <GlassCard className="max-w-md mx-auto text-center">
            <p className="text-destructive mb-4">Erro ao carregar o jogo</p>
            <ArrowNavButton direction="left" label="Voltar aos Jogos" onClick={() => navigate("/games")} />
          </GlassCard>
        </PageContainer>
      </div>
    );
  }

  // Renderizar o componente específico baseado no tipo do jogo
  switch (gameType) {
    case "quiz":
      return <QuizPlayer />;
    case "memory":
      return <MemoryPlayer />;
    case "wordsearch":
      return <WordSearchPlayer />;
    case "puzzle":
      return <PuzzlePlayer />;
    case "adventure":
      return <Suspense fallback={<GamePlayerSkeleton />}><AdventurePlayer key={id} /></Suspense>;
    default:
      return (
        <div className="min-h-screen bg-gradient-to-b from-background to-background/80">
          <FuturisticNavbar />
          <PageContainer>
            <GlassCard className="max-w-md mx-auto text-center">
              <p className="text-destructive mb-4">Tipo de jogo desconhecido</p>
              <ArrowNavButton direction="left" label="Voltar aos Jogos" onClick={() => navigate("/games")} />
            </GlassCard>
          </PageContainer>
        </div>
      );
  }
}
