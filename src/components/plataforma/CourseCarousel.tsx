import { stripEmoji } from "@/lib/stripEmoji";
import { BubbleTitleText } from "@/components/ui/bubble-title-text";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { cn } from "@/lib/utils";
import contosCapa from "@/assets/contos_biblicos_capa.png.asset.json";
import parabolasCapa from "@/assets/parabolas_de_jesus_capa.png.asset.json";
import aprendendoCapa from "@/assets/aprendendo_a_rezar_capa.png.asset.json";
import clubePequenosCapa from "@/assets/clube_dos_pequenos_capa.png.asset.json";
import bibliaFaladaCapa from "@/assets/biblia_falada_capa.png.asset.json";
import freiGilsinhoCapa from "@/assets/frei_gilsinho_capa.png.asset.json";
import animesCapa from "@/assets/animes_capa.png.asset.json";

const CAPA_POR_TITULO: Array<[string, string]> = [
  ["Contos Bíblicos", contosCapa.url],
  ["Bíblia Falada", bibliaFaladaCapa.url],
  ["As Parábolas de Jesus", parabolasCapa.url],
  ["Aprendendo a Rezar", aprendendoCapa.url],
  ["Clube dos Pequenos", clubePequenosCapa.url],
  ["Animes", animesCapa.url],
  ["Frei Gilsinho", freiGilsinhoCapa.url],
];

const thumbFor = (item: { title: string; thumbnail?: string | null }) =>
  CAPA_POR_TITULO.find(([prefix]) => item.title?.startsWith(prefix))?.[1] ?? item.thumbnail;

interface CourseCarouselItem {
  id: string;
  title: string;
  thumbnail?: string;
  linkTo: string;
}

interface CourseCarouselProps {
  items: CourseCarouselItem[];
  title?: string;
  description?: string;
  className?: string;
}

const DESCRIPTION_LIMIT = 90;

function SectionDescription({ text: rawText, attached }: { text: string; attached: boolean }) {
  const text = stripEmoji(rawText);
  const [expanded, setExpanded] = useState(false);
  const long = text.length > DESCRIPTION_LIMIT;
  const shown = !long || expanded ? text : text.slice(0, DESCRIPTION_LIMIT).trimEnd() + "…";
  return (
    <div className={cn("glass-panel relative z-[1] rounded-3xl px-4 pb-3 text-sm text-foreground", attached ? "-mt-3 rounded-t-none pt-5" : "pt-3")}>
      <p className="relative">
        {shown}
        {long && (
          <button type="button" onClick={() => setExpanded((v) => !v)} className="ml-1 font-semibold text-primary">
            {expanded ? "Ver menos" : "Ver mais"}
          </button>
        )}
      </p>
    </div>
  );
}

/** Violet title bubble with an optional description card attached below ("Ver mais" for long text). */
export function SectionHeader({ title, description, className }: { title?: string; description?: string; className?: string }) {
  if (!title && !description) return null;
  return (
    <div className={cn("mb-4", className)}>
      {title && (
        <div className="glow-card glow-user relative z-[2] rounded-3xl px-4 py-3 text-feature-foreground">
          <h2 className="bubble-title relative"><BubbleTitleText text={title} /></h2>
        </div>
      )}
      {description && <SectionDescription text={description} attached={!!title} />}
    </div>
  );
}

export function CourseCarousel({
  items,
  title,
  description,
  className,
  ratio = 9 / 16,
}: CourseCarouselProps & { ratio?: number }) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className={cn("w-full", className)}>
      <SectionHeader title={title} description={description} />

      <Carousel
        opts={{
          align: "start",
          loop: items.length > 2,
        }}
        className="w-full"
      >
        <CarouselContent className="-ml-2 md:-ml-4">
          {items.map((item) => (
            <CarouselItem
              key={item.id}
              className="pl-2 md:pl-4 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5"
            >
              <Link to={item.linkTo} className="block group">
                <div className="relative overflow-hidden rounded-lg">
                  <AspectRatio ratio={ratio}>
                    {thumbFor(item) ? (
                      <img
                        src={thumbFor(item)!}
                        alt={stripEmoji(item.title)}
                        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center">
                        <span className="text-foreground/50 text-center text-sm px-2">
                          {stripEmoji(item.title)}
                        </span>
                      </div>
                    )}
                  </AspectRatio>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                    <span className="text-foreground text-sm font-medium line-clamp-2">
                      {stripEmoji(item.title)}
                    </span>
                  </div>
                </div>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
      {items.length > 1 && (
          <>
            <CarouselPrevious className="flex left-1 md:-left-4" />
            <CarouselNext className="flex right-1 md:-right-4" />
          </>
        )}
      </Carousel>
    </div>
  );
}
