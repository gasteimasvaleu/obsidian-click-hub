import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import estrelaDeBelem from "@/assets/presepio/estrela.webp";
import { icon3DSrc } from "@/lib/icons3d";
import { diaLiturgico, rotuloTempo, type Cor } from "@/lib/liturgia/calendario";

/** The Church's white is shown as bright gold (dark text): a white pill would disappear on the page. */
const TOM: Record<Cor, string> = {
  verde: "aura-card glow-liturgical-green text-white",
  roxo: "aura-card glow-vivid-purple text-white",
  branco: "gold-pill",
  vermelho: "aura-card glow-vivid-red text-white",
  rosa: "aura-card glow-hot-pink text-white",
};

/** Pílula com o tempo litúrgico de hoje, na cor dele; leva à Liturgia. */
export function LiturgicalBanner({ className = "", data }: { className?: string; data?: Date }) {
  const l = diaLiturgico(data ?? new Date());
  const natal = l.tempo === "Natal";
  const especial = natal || ["Advento", "Quaresma", "Semana Santa"].includes(l.tempo);
  return (
    <Link to={`/liturgia?aba=${especial ? "tempo" : "calendario"}`}
      className={`aura-pill ${TOM[l.cor]} flex h-[60px] items-center gap-3 rounded-full p-1.5 pr-4 transition-transform active:scale-[0.99] ${className}`}>
      <span className={`pill-orb ${natal ? "pill-orb-night" : ""} grid size-12 shrink-0 place-items-center rounded-full`}>
        <img src={natal ? estrelaDeBelem : icon3DSrc("liturgia")} alt="" aria-hidden="true" width={40} height={40} className="size-10 object-contain drop-shadow-md" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs font-semibold leading-tight">Hoje na Igreja{l.festa && ` · ${l.tempo}`}</span>
        <span className="block truncate text-[17px] font-bold leading-snug max-[359px]:text-[15px]">{l.festa ?? rotuloTempo(l)}</span>
      </span>
      <ChevronRight className="size-5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
    </Link>
  );
}
