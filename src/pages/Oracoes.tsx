import { SectionHeader } from "@/components/plataforma/CourseCarousel";
import { PageContainer } from "@/components/layout/Page";
import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FuturisticNavbar } from "@/components/FuturisticNavbar";
import { GlassCard } from "@/components/GlassCard";
import { CategoryGrid, categories } from "@/components/oracoes/CategoryGrid";
import { PrayerCard } from "@/components/oracoes/PrayerCard";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { BookHeart, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import oracoesTopoVideo from "@/assets/oracoes/oracoes-topo.mp4.asset.json";
interface Prayer {
  id: string;
  title: string;
  content: string;
  category: string;
  icon_name: string;
  display_order: number;
}
const Oracoes = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>("familia");
  const [showFavorites, setShowFavorites] = useState(false);
  const {
    user
  } = useAuth();
  const queryClient = useQueryClient();
  const listRef = useRef<HTMLDivElement>(null);
  const scrollToList = () => requestAnimationFrame(() => listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));

  // Fetch prayers
  const {
    data: prayers = [],
    isLoading: loadingPrayers
  } = useQuery({
    queryKey: ["prayers"],
    queryFn: async () => {
      const {
        data,
        error
      } = await supabase.from("prayers").select("*").eq("available", true).order("display_order", {
        ascending: true
      });
      if (error) throw error;
      return data as Prayer[];
    }
  });

  // Opened from a reminder: /oracoes?categoria=noite
  const [params] = useSearchParams();
  const pedida = params.get("categoria");
  const listaPronta = !loadingPrayers;
  useEffect(() => {
    if (!listaPronta || !categories.some((c) => c.id === pedida)) return;
    setShowFavorites(false);
    setSelectedCategory(pedida);
    requestAnimationFrame(() => listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }, [pedida, listaPronta]);

  // Fetch user favorites
  const {
    data: favorites = [],
    isLoading: loadingFavorites
  } = useQuery({
    queryKey: ["user-favorite-prayers", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const {
        data,
        error
      } = await supabase.from("user_favorite_prayers").select("prayer_id").eq("user_id", user!.id);
      if (error) throw error;
      return data.map(f => f.prayer_id);
    }
  });

  // Toggle favorite mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async (prayerId: string) => {
      if (!user) {
        toast.error("Faça login para favoritar orações");
        throw new Error("Not authenticated");
      }
      const isFavorite = favorites.includes(prayerId);
      if (isFavorite) {
        const {
          error
        } = await supabase.from("user_favorite_prayers").delete().eq("user_id", user.id).eq("prayer_id", prayerId);
        if (error) throw error;
      } else {
        const {
          error
        } = await supabase.from("user_favorite_prayers").insert({
          user_id: user.id,
          prayer_id: prayerId
        });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["user-favorite-prayers", user?.id]
      });
    },
    onError: (error: Error) => {
      if (error.message !== "Not authenticated") {
        toast.error("Erro ao atualizar favorito");
      }
    }
  });
  const handleToggleFavorite = (prayerId: string) => {
    toggleFavoriteMutation.mutate(prayerId);
  };
  const handleSelectCategory = (category: string | null) => {
    setShowFavorites(false);
    setSelectedCategory(category);
    scrollToList();
  };
  const handleToggleFavorites = () => {
    setShowFavorites(!showFavorites);
    if (!showFavorites) {
      setSelectedCategory(null);
    }
    scrollToList();
  };

  // Filter prayers based on selection
  const filteredPrayers = showFavorites ? prayers.filter(p => favorites.includes(p.id)) : selectedCategory ? prayers.filter(p => p.category === selectedCategory) : prayers;
  const selectedCategoryName = showFavorites ? "Favoritos" : categories.find(c => c.id === selectedCategory)?.name || "Todas";
  return <div className="min-h-screen bg-background relative">
      <FuturisticNavbar />

      <PageContainer>
        {/* Header */}
        <div className="flex justify-center mb-8">
          <div className="flex flex-col items-center w-full max-w-4xl">
            {/* Video Animation */}
            <div className="flex justify-center w-full mb-6">
              <GlassCard className="w-full max-w-4xl p-0 overflow-hidden">
                <video src={oracoesTopoVideo.url} className="aspect-video w-full h-auto object-cover" autoPlay muted playsInline onError={e => {
                // Hide video container if video fails to load
                (e.target as HTMLVideoElement).parentElement?.classList.add("hidden");
              }} />
              </GlassCard>
            </div>

            <div className="w-full max-w-4xl mx-auto">
            <SectionHeader title="Livrinho de Orações" description="Encontre a oração perfeita para cada momento" className="mb-0" />
          </div>
          </div>
        </div>

        {/* Categories Grid */}
        <div className="max-w-4xl mx-auto">
          <CategoryGrid selectedCategory={selectedCategory} onSelectCategory={handleSelectCategory} showFavorites={showFavorites} onToggleFavorites={handleToggleFavorites} favoritesCount={favorites.length} />
        </div>

        {/* Prayers List */}
        <div ref={listRef} className="max-w-4xl mx-auto scroll-mt-24">
          <SectionHeader title={selectedCategoryName} description={`${filteredPrayers.length} ${filteredPrayers.length === 1 ? "oração" : "orações"}`} />

          {loadingPrayers || loadingFavorites ? <div className="space-y-4">
              {[1, 2, 3].map(i => <GlassCard key={i}>
                  <Skeleton className="h-6 w-48 mb-4" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-3/4" />
                </GlassCard>)}
            </div> : filteredPrayers.length === 0 ? <GlassCard className="text-center py-12">
              <BookHeart className="mx-auto mb-4 text-primary/40" size={48} />
              <p className="text-foreground/60">
                {showFavorites ? "Você ainda não favoritou nenhuma oração" : "Nenhuma oração encontrada nesta categoria"}
              </p>
            </GlassCard> : <div className="space-y-4">
              {filteredPrayers.map(prayer => <PrayerCard key={prayer.id} id={prayer.id} title={prayer.title} content={prayer.content} isFavorite={favorites.includes(prayer.id)} onToggleFavorite={handleToggleFavorite} />)}
            </div>}
        </div>
      </PageContainer>
    </div>;
};
export default Oracoes;