import { LiturgicalBanner } from "@/components/liturgia/LiturgicalBanner";
import { PageContainer } from "@/components/layout/Page";
import { Icon3D, type Icon3DName } from "@/components/Icon3D";
import { CylinderCarousel } from "@/components/ui/3d-cylinder-carousel";
import { BubbleTitleText } from "@/components/ui/bubble-title-text";
import homeVideo from "@/assets/home_intro_video.mp4.asset.json";
import homePoster from "@/assets/home_intro_poster.webp";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { FuturisticNavbar } from "@/components/FuturisticNavbar";
import { ArrowRight } from "lucide-react";

import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";

/** Neighbours in the cylinder never share a tone. */
const features: { title: string; icon: Icon3DName; color: string; to: string }[] = [
  { title: "Bíblia Interativa", icon: "biblia", color: "glow-vivid-blue", to: "/biblia" },
  { title: "Estudo Bíblico", icon: "estudo-biblico", color: "glow-lime", to: "/estudo" },
  { title: "Devocional Diário", icon: "devocional", color: "glow-vivid-purple", to: "/devocional" },
  { title: "Orações", icon: "oracoes", color: "glow-yellow", to: "/oracoes" },
  { title: "Bíbliafy", icon: "bibliafy", color: "glow-hot-pink", to: "/audiofy" },
  { title: "Colorir", icon: "colorir", color: "glow-cyan", to: "/colorir" },
  { title: "Amigo Divino", icon: "amigo-divino", color: "glow-vivid-red", to: "/amigodivino" },
  { title: "Guia para Pais", icon: "guia-pais", color: "glow-orange", to: "/guia-pais" },
  { title: "Games", icon: "games", color: "glow-electric-blue", to: "/games" },
  { title: "Terço", icon: "terco", color: "glow-yellow", to: "/terco" },
];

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

  return (
    <div className="home-light min-h-screen bg-background text-foreground relative flex flex-col">
      <FuturisticNavbar light />
      <PageContainer>
        <div className="flex justify-center pb-4">
          <div className="glass-panel relative w-full max-w-[500px] md:max-w-none overflow-hidden rounded-3xl">
          <video
            ref={heroVideoRef}
            src={homeVideo.url}
            poster={homePoster}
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
          className="aura-card glow-user relative mb-6 flex h-[100px] w-full justify-between overflow-visible rounded-3xl pl-28 pr-5 text-feature-foreground hover:bg-transparent hover:text-feature-foreground"
        >
          {/* The people stand taller than the button; the frame rounds only their bottom corner to match it. */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-[25px] bottom-0 overflow-hidden rounded-b-3xl">
            <img
              src="https://fnksvazibtekphseknob.supabase.co/storage/v1/object/public/criativos/botaocursos4.png"
              alt=""
              className="absolute bottom-0 left-2 h-[125px] w-[95px] object-contain object-bottom"
            />
          </span>
          <span className="bubble-title flex-1 text-center"><BubbleTitleText text={mainAction.title} /></span>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-feature-foreground/40 bg-feature-foreground/20 text-feature-foreground">
            <ArrowRight className="!h-5 !w-5" aria-hidden="true" />
          </span>
        </Button>

        <CylinderCarousel
          label="Funções do app"
          className="-mx-[13px] -mt-4"
          stageClassName="h-[350px] md:h-[440px]"
          onSelect={(i) => navigate(features[i].to)}
          items={features.map(({ title, icon, color }) => ({
            id: icon,
            title,
            thumb: <Icon3D name={icon} loading="eager" className="size-7" />,
            card: (
              <span className={`aura-card ${color} flex h-full w-full flex-col items-center rounded-[28px] px-4 pb-6 pt-5 text-white`}>
                <span className="flex min-h-0 w-full flex-1 items-center justify-center">
                  <Icon3D name={icon} loading="eager" className="h-full w-full drop-shadow-xl" />
                </span>
                <span className="mt-3 w-full text-balance text-center text-2xl font-extrabold leading-tight">{title}</span>
              </span>
            ),
          }))}
        />

        {highlights.length > 0 && (
          <section className="mt-6">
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
      </PageContainer>
    </div>
  );
};

export default Index;
