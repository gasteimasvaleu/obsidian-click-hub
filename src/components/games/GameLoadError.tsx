import { FuturisticNavbar } from "@/components/FuturisticNavbar";
import { GlassCard } from "@/components/GlassCard";
import { PageContainer } from "@/components/layout/Page";
import { ArrowNavButton } from "@/components/plataforma/BackArrowButton";

export function GameLoadError() {
  return (
    <div className="min-h-screen bg-background">
      <FuturisticNavbar />
      <PageContainer>
        <GlassCard className="mx-auto max-w-md text-center">
          <p className="mb-4 text-destructive">Não foi possível abrir o jogo</p>
          <ArrowNavButton direction="left" label="Voltar aos Jogos" to="/games" />
        </GlassCard>
      </PageContainer>
    </div>
  );
}
