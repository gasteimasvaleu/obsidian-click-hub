import { ArrowNavButton } from "@/components/plataforma/BackArrowButton";
import { PageContainer } from "@/components/layout/Page";
import { useNavigate } from 'react-router-dom';
import { FuturisticNavbar } from '@/components/FuturisticNavbar';
import { GlassCard } from '@/components/GlassCard';
import { PhotoUploader } from '@/components/colorir/PhotoUploader';
import { SectionHeader } from '@/components/plataforma/CourseCarousel';
import fotoImg from '@/assets/colorir/transformar-foto.png.asset.json';
import { useAIConsent } from '@/hooks/useAIConsent';
import { AIConsentDialog } from '@/components/AIConsentDialog';
import { useState } from 'react';

const PhotoTransformPage = () => {
  const navigate = useNavigate();
  const { showConsent, setShowConsent, acceptConsent, hasConsent } = useAIConsent();
  const [consentChecked, setConsentChecked] = useState(false);

  // Show consent on first interaction if not yet accepted
  const handlePageInteraction = () => {
    if (!consentChecked && !hasConsent()) {
      setShowConsent(true);
      setConsentChecked(true);
      return false;
    }
    return true;
  };

  const handleTransformed = (transformedUrl: string, _originalUrl: string) => {
    navigate(`/colorir/editor/photo?photoUrl=${encodeURIComponent(transformedUrl)}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <FuturisticNavbar />

      <PageContainer>
        <ArrowNavButton direction="left" label="Voltar" onClick={() => navigate('/colorir')} className="mb-4" />

        <div className="mb-6">
          <SectionHeader title="Transformar Foto" className="mb-0" />
          <GlassCard className="-mt-4 rounded-t-none pt-7 text-center">
            <div className="aura-card aura-compact glow-hot-pink mx-auto mb-3 flex size-28 items-center justify-center rounded-3xl">
              <img src={fotoImg.url} alt="Câmera com uma foto se transformando em desenho" className="size-[88px] object-contain drop-shadow-lg" />
            </div>
            <p className="text-muted-foreground text-sm">
              A inteligência artificial vai transformar sua foto em um desenho para colorir!
            </p>
          </GlassCard>
          </div>

        <div onClick={handlePageInteraction}>
          <PhotoUploader onTransformed={handleTransformed} />
        </div>
      </PageContainer>

      <AIConsentDialog
        open={showConsent}
        onAccept={() => {
          acceptConsent();
          setShowConsent(false);
        }}
        onCancel={() => setShowConsent(false)}
      />
    </div>
  );
};

export default PhotoTransformPage;
