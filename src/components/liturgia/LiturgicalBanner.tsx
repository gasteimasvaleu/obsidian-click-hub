import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { Icon3D } from "@/components/Icon3D";
import { diaLiturgico, rotuloTempo, type Cor } from "@/lib/liturgia/calendario";
import { iconeDoDia } from "@/lib/liturgia/icones";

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
  const especial = ["Advento", "Natal", "Quaresma", "Semana Santa"].includes(l.tempo);
  const nome = l.festa ?? rotuloTempo(l);
  const letra = nome.length > 22 ? "text-[15px] max-[359px]:text-[13px]" : "text-[17px] max-[359px]:text-[15px]";
  return (
    <Link to={`/liturgia?aba=${especial ? "tempo" : "calendario"}`}
      className={`aura-pill ${TOM[l.cor]} flex h-[60px] items-center gap-3 rounded-full p-1.5 pr-4 transition-transform active:scale-[0.99] ${className}`}>
      <span className={`pill-orb ${l.cor === "branco" ? "pill-orb-night" : ""} grid size-12 shrink-0 place-items-center rounded-full`}>
        <Icon3D name={iconeDoDia(l)} loading="eager" className="size-10 drop-shadow-md" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs font-semibold leading-tight">Hoje na Igreja{l.festa && ` · ${l.tempo}`}</span>
        <span className={`block truncate font-bold leading-snug ${letra}`}>{nome}</span>
      </span>
      <ChevronRight className="size-5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
    </Link>
  );
}
