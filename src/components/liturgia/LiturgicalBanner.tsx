import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { diaLiturgico, rotuloTempo } from "@/lib/liturgia/calendario";
import { colorSwatch } from "@/lib/liturgia/normalize";

/** Faixa com o tempo litúrgico de hoje e sua cor. */
export function LiturgicalBanner({ className = "" }: { className?: string }) {
  const l = diaLiturgico(new Date());
  const especial = ["Advento", "Natal", "Quaresma", "Semana Santa"].includes(l.tempo);
  return (
    <Link to={`/liturgia?aba=${especial ? "tempo" : "calendario"}`}
      className={`flex items-center gap-3 rounded-full border border-border bg-card px-4 py-2.5 shadow-sm transition hover:shadow-md ${className}`}>
      <span className="h-4 w-4 shrink-0 rounded-full border border-border" style={{ background: colorSwatch(l.cor) }} aria-hidden />
      <span className="min-w-0 flex-1 truncate text-sm">
        <span className="font-bold text-foreground">{rotuloTempo(l)}</span>
        {l.festa && <span className="text-muted-foreground"> · {l.festa}</span>}
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-primary" aria-hidden />
    </Link>
  );
}
