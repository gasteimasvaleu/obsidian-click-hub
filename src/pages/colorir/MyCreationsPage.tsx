import { ArrowNavButton } from "@/components/plataforma/BackArrowButton";
import { PageContainer } from "@/components/layout/Page";
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { FuturisticNavbar } from '@/components/FuturisticNavbar';
import { GlassCard } from '@/components/GlassCard';
import { SectionHeader } from '@/components/plataforma/CourseCarousel';
import { CreationCard } from '@/components/colorir/CreationCard';
import { ShareModal } from '@/components/colorir/ShareModal';
import { EmptyState } from '@/components/EmptyState';
import criacoesImg from '@/assets/icons-3d/colorir-minhas-criacoes.webp';
import { Button } from '@/components/ui/button';
import { Loader2 } from "lucide-react";
import { Icon3D } from "@/components/Icon3D";
import { toast } from 'sonner';

interface Creation {
  id: string;
  title: string;
  colored_image_url: string;
  is_from_photo: boolean;
  created_at: string;
}

const MyCreationsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [creations, setCreations] = useState<Creation[]>([]);
  const [loading, setLoading] = useState(true);
  const [shareModal, setShareModal] = useState<{ open: boolean; imageUrl: string; title: string }>({
    open: false,
    imageUrl: '',
    title: '',
  });

  useEffect(() => {
    if (user) loadCreations();
  }, [user]);

  const loadCreations = async () => {
    const { data, error } = await supabase
      .from('user_coloring_creations')
      .select('*')
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false });

    if (error) {
      toast.error('Erro ao carregar criações');
      console.error(error);
    } else {
      setCreations(data || []);
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('user_coloring_creations')
      .delete()
      .eq('id', id);

    if (error) {
      toast.error('Erro ao excluir');
    } else {
      setCreations((prev) => prev.filter((c) => c.id !== id));
      toast.success('Criação excluída');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <FuturisticNavbar />

      <PageContainer>
        <ArrowNavButton direction="left" label="Voltar" onClick={() => navigate('/colorir')} className="mb-4" />

        <SectionHeader title="Minhas Criações" className="mb-0" />
        <GlassCard className="-mt-4 pt-7 rounded-t-none text-center mb-6">
          <div className="aura-card aura-compact glow-cyan mx-auto mb-3 flex size-28 items-center justify-center rounded-3xl">
            <img src={criacoesImg} alt="Pasta de desenhos coloridos" className="size-[88px] object-contain drop-shadow-lg" />
          </div>
          <p className="text-muted-foreground text-sm">
            {loading ? 'Carregando...' : `${creations.length} ${creations.length === 1 ? 'criação' : 'criações'}`}
          </p>
        </GlassCard>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 size={32} className="animate-spin text-primary" />
          </div>
        ) : creations.length === 0 ? (
          <EmptyState
            icon={<Icon3D name="colorir-minhas-criacoes" className="size-16" />}
            title="Nenhuma criação ainda"
            description="Comece a colorir desenhos bíblicos e eles aparecerão aqui!"
            action={{
              label: 'Começar a Colorir',
              onClick: () => navigate('/colorir'),
            }}
          />
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {creations.map((creation) => (
              <CreationCard
                key={creation.id}
                id={creation.id}
                title={creation.title}
                coloredImageUrl={creation.colored_image_url}
                isFromPhoto={creation.is_from_photo}
                createdAt={creation.created_at}
                onShare={(imageUrl, title) =>
                  setShareModal({ open: true, imageUrl, title })
                }
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </PageContainer>

      <ShareModal
        open={shareModal.open}
        onClose={() => setShareModal((s) => ({ ...s, open: false }))}
        imageUrl={shareModal.imageUrl}
        title={shareModal.title}
      />
    </div>
  );
};

export default MyCreationsPage;
