import { LiturgicalBanner } from "@/components/liturgia/LiturgicalBanner";
import { PageContainer } from "@/components/layout/Page";
import { Icon3D, type Icon3DName } from "@/components/Icon3D";
import { BubbleTitleText } from "@/components/ui/bubble-title-text";
import homeVideo from "@/assets/home_intro_video.mp4.asset.json";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { FuturisticNavbar } from "@/components/FuturisticNavbar";
import { ArrowRight } from "lucide-react";

import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";

const Index = () => {
  const navigate = useNavigate();
  const heroVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const returnUrl = localStorage.getItem('returnUrl');
    if (returnUrl) {
      localStorage.removeItem('returnUrl');
      localStorage.removeItem('appState');
    }
  }, []);

  useEffect(() => {
    const v = heroVideoRef.current;
    if (!v) return;
    const tryPlay = () => v.play().catch(() => {});
    tryPlay();
    const onTap = () => { tryPlay(); };
    document.addEventListener('touchstart', onTap, { once: true, passive: true });
    return () => document.removeEventListener('touchstart', onTap);
  }, []);

  const { data: highlights = [] } = useQuery({
    queryKey: ['home_highlights'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('home_highlights' as any)
        .select('*')
        .order('display_order', { ascending: true });
      if (error) throw error;
      return (data as any[]) || [];
    },
  });

  const [emblaRef] = useEmblaCarousel({ loop: true, align: 'center' }, [
    Autoplay({ delay: 3000, stopOnInteraction: false, stopOnMouseEnter: true }),
  ]);

  const mainAction = {
    title: "Acessar Cursos",
    action: () => navigate('/plataforma'),
  };

  /** Cards alternate vivid colours by position (strong, then light), so neighbours never look alike. */
  const cardColors = ["glow-vivid-blue", "glow-lime", "glow-vivid-purple", "glow-yellow", "glow-hot-pink", "glow-cyan", "glow-vivid-red", "glow-orange", "glow-electric-blue", "glow-lime"];
  /** Light tones take dark text and a dark arrow circle. */
  const lightColors = ["glow-lime", "glow-yellow", "glow-cyan", "glow-orange"];
  const featureActions = [
    { title: "Bíblia Interativa", icon: "biblia" as Icon3DName, action: () => navigate('/biblia') },
    { title: "Estudo Bíblico", icon: "estudo-biblico" as Icon3DName, action: () => navigate('/estudo') },
    { title: "Devocional Diário", icon: "devocional" as Icon3DName, action: () => navigate('/devocional') },
    { title: "Orações", icon: "oracoes" as Icon3DName, action: () => navigate('/oracoes') },
    { title: "Bíbliafy", icon: "bibliafy" as Icon3DName, action: () => navigate('/audiofy') },
    { title: "Colorir", icon: "colorir" as Icon3DName, action: () => navigate('/colorir') },
    { title: "Amigo Divino", icon: "amigo-divino" as Icon3DName, action: () => navigate('/amigodivino') },
    { title: "Guia para Pais", icon: "guia-pais" as Icon3DName, action: () => navigate('/guia-pais') },
    { title: "Games", icon: "games" as Icon3DName, action: () => navigate('/games') },
    { title: "Terço", icon: "terco" as Icon3DName, action: () => navigate('/terco') },
  ];

  return (
    <div className="home-light min-h-screen bg-background text-foreground relative flex flex-col">
      <FuturisticNavbar light />
      <PageContainer className="pb-0">
        <div className="flex justify-center pb-4">
          <div className="glass-panel relative w-full max-w-[500px] md:max-w-none overflow-hidden rounded-3xl">
          <video
            ref={heroVideoRef}
            src={homeVideo.url}
            className="block w-full max-h-[260px] object-contain md:max-h-none md:aspect-video md:object-cover"
            autoPlay muted playsInline
            onEnded={(e) => {
              const video = e.currentTarget;
              video.currentTime = 0;
              video.play().catch(() => {});
            }}
          />
          </div>
        </div>

        <LiturgicalBanner className="mb-4" />

        <Button
          variant="ghost"
          onClick={mainAction.action}
          className="glow-card glow-user relative mb-6 flex h-[100px] w-full justify-between overflow-visible rounded-3xl pl-28 pr-5 text-feature-foreground hover:bg-transparent hover:text-feature-foreground"
        >
          <img
            src="https://fnksvazibtekphseknob.supabase.co/storage/v1/object/public/criativos/botaocursos4.png"
            alt=""
            className="pointer-events-none absolute bottom-0 left-2 h-[125px] w-[95px] object-contain object-bottom"
          />
          <span className="bubble-title flex-1 text-center"><BubbleTitleText text={mainAction.title} /></span>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-feature-foreground/40 bg-feature-foreground/20 text-feature-foreground">
            <ArrowRight className="!h-5 !w-5" aria-hidden="true" />
          </span>
        </Button>

        {highlights.length > 0 && (
          <section className="mb-6">
            <div className="glow-card glow-user relative mb-3 flex h-[50px] items-center justify-center rounded-3xl text-feature-foreground">
              <h2 className="bubble-title"><BubbleTitleText text="Confira nossos Lançamentos" /></h2>
            </div>
            <div className="overflow-hidden pb-2" ref={emblaRef}>
              <div className="-ml-3 flex">
                {highlights.map((h: any) => (
                  <Button
                    variant="ghost"
                    key={h.id}
                    className="h-auto shrink-0 flex-[0_0_auto] items-start overflow-visible rounded-lg py-0 pl-3 pr-0 hover:bg-transparent"
                    onClick={() => h.link_to && navigate(h.link_to)}
                    aria-label={h.title || 'Lançamento'}
                  >
                    <img src={h.image_url} alt={h.title || 'Lançamento'} className="aspect-[300/580] w-[108px] rounded-lg object-cover" />
                  </Button>
                ))}
              </div>
            </div>
          </section>
        )}

        <div className="-mx-[13px] overflow-hidden rounded-t-3xl sm:mx-0">
          {featureActions.map((action, index) => {
            const isLast = index === featureActions.length - 1;
            const color = cardColors[index % cardColors.length];
            const onLight = lightColors.includes(color);
            return (
              <button
                key={action.title}
                type="button"
                onClick={action.action}
                className={`glow-card ${color} relative ${isLast ? "items-start pb-[calc(env(safe-area-inset-bottom)+7rem)]" : "h-[88px] items-center"} flex w-full ${onLight ? "text-foreground" : "text-feature-foreground"} transition-transform duration-200 active:scale-[0.98] ${index > 0 ? "-mt-4" : ""} rounded-t-3xl px-6 py-5 text-left`}
                style={{ zIndex: index + 1 }}
                aria-label={`Abrir ${action.title}`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 animate-shine motion-reduce:animate-none"
                  style={{
                    background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.35) 50%, transparent 100%)",
                    animationDelay: `${1.2 + index * 0.5}s`,
                  }}
                />
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Icon3D name={action.icon} className="drop-shadow-md" />
                  <span className="truncate text-lg font-bold">{action.title}</span>
                </div>
                <span className={`ml-4 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border ${onLight ? "border-foreground/25 bg-white/45 text-foreground" : "border-feature-foreground/40 bg-feature-foreground/20 text-feature-foreground"}`}>
                  <ArrowRight size={24} aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </PageContainer>
    </div>
  );
};

export default Index;
