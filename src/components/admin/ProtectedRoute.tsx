import { ReactNode, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { WhatsAppGate } from '@/components/WhatsAppGate';
import { StickerReveal } from '@/components/figurinhas/StickerReveal';

interface ProtectedRouteProps {
  children: ReactNode;
  requireAdmin?: boolean;
}

export const ProtectedRoute = ({ children, requireAdmin = false }: ProtectedRouteProps) => {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        navigate('/login', { replace: true });
      } else if (requireAdmin && !isAdmin) {
        toast.error('Você não tem permissão para acessar esta página');
        navigate('/');
      }
    }
  }, [user, isAdmin, loading, navigate, requireAdmin]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-primary text-xl">Carregando...</div>
      </div>
    );
  }

  if (!user || (requireAdmin && !isAdmin)) {
    return null;
  }

  return requireAdmin ? <div className="min-h-screen bg-background text-foreground">{children}</div> : <WhatsAppGate afterGate={<StickerReveal />}>{children}</WhatsAppGate>;
};
