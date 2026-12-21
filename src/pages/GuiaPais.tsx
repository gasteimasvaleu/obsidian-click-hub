import { useState, useEffect } from "react";
import { PageContainer } from "@/components/layout/Page";
import { FuturisticNavbar } from "@/components/FuturisticNavbar";
import { GlassCard } from "@/components/GlassCard";
import { ParentsGuideForm } from "@/components/guia-pais/ParentsGuideForm";
import { GuideDisplay } from "@/components/guia-pais/GuideDisplay";
import { useToast } from "@/hooks/use-toast";
import { useAIConsent } from "@/hooks/useAIConsent";
import { AIConsentDialog } from "@/components/AIConsentDialog";
import { useLoading } from "@/contexts/LoadingContext";
import guiaPaisTopoVideo from "@/assets/guia-pais/guia-pais-topo.mp4.asset.json";

export interface FormData {
  nome: string;
  sexo: 'masculino' | 'feminino' | '';
  idade: number;
  comportamento: string[];
  personalidade: string[];
  nivelBiblico: 'iniciante' | 'intermediario' | 'avancado' | '';
  contexto: string;
  desafio: string;
  passagem: string;
}

export interface Guide {
  perfil_crianca: string;
  contexto_passagem: string;
  objetivos: string[];
  roteiro_conversa: {
    passo: number;
    titulo: string;
    descricao: string;
    tempo_estimado: string;
  }[];
  atividades_praticas: {
    titulo: string;
    descricao: string;
    materiais: string[];
    duracao: string;
  }[];
  frases_prontas: {
    iniciar: string[];
    explicar: string[];
    perguntas: string[];
  };
  desafios_solucoes: {
    desafio: string;
    solucao: string;
  }[];
  plano_reforco: {
    primeira_semana: string[];
    proximos_dias: string[];
  };
  recursos_extras: {
    tipo: string;
    titulo: string;
    descricao: string;
  }[];
  dicas_personalizadas: string[];
}

const GuiaPais = () => {
  const [formData, setFormData] = useState<FormData>({
    nome: '',
    sexo: '',
    idade: 7,
    comportamento: [],
    personalidade: [],
    nivelBiblico: '',
    contexto: '',
    desafio: '',
    passagem: ''
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedGuide, setGeneratedGuide] = useState<Guide | null>(null);
  const { toast } = useToast();
  const { showConsent, setShowConsent, acceptConsent, requireConsent } = useAIConsent();
  const { showLoading, hideLoading } = useLoading();


  const doGenerateGuide = async () => {
    setIsGenerating(true);
    showLoading('Gerando guia personalizado...');
    
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-parents-guide`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ formData })
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao gerar guia');
      }

      const { guide } = await response.json();
      setGeneratedGuide(guide);
      
      toast({
        title: "Guia personalizado criado!",
        description: "Seu guia está pronto para usar.",
      });

      window.scrollTo({ top: 0, behavior: 'smooth' });
      
    } catch (error) {
      console.error('Erro ao gerar guia:', error);
      toast({
        title: "Erro ao gerar guia",
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
      hideLoading();
    }
  };

  const handleGenerateGuide = () => {
    requireConsent(() => {
      doGenerateGuide();
    });
  };

  const handleConsentAccepted = () => {
    acceptConsent();
    doGenerateGuide();
  };

  const handleNewGuide = () => {
    setGeneratedGuide(null);
    setFormData({
      nome: '',
      sexo: '',
      idade: 7,
      comportamento: [],
      personalidade: [],
      nivelBiblico: '',
      contexto: '',
      desafio: '',
      passagem: ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden">
      <FuturisticNavbar />
      
      <PageContainer>
        <div className="flex flex-col items-center w-full max-w-4xl mx-auto">
        {/* Video animation */}
        <div className="flex justify-center w-full mb-8">
          <GlassCard className="w-full max-w-4xl p-0 overflow-hidden">
              <video
                src={guiaPaisTopoVideo.url}
                className="aspect-video w-full h-auto object-cover"
                autoPlay
                muted
                playsInline
                onEnded={(e) => {
                  e.currentTarget.currentTime = 0;
                }}
              />
            </GlassCard>
          </div>
          
          {!generatedGuide ? (
            <ParentsGuideForm
              formData={formData}
              setFormData={setFormData}
              onGenerate={handleGenerateGuide}
              isGenerating={isGenerating}
            />
          ) : (
            <div className="w-full max-w-4xl mx-auto">
              <GuideDisplay 
              guide={generatedGuide} 
              formData={formData}
              onNewGuide={handleNewGuide}
            />
            </div>
          )}
        </div>
      </PageContainer>

      <AIConsentDialog
        open={showConsent}
        onAccept={handleConsentAccepted}
        onCancel={() => setShowConsent(false)}
      />
    </div>
  );
};

export default GuiaPais;
