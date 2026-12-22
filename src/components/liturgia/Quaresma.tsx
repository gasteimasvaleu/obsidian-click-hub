import { BubbleSection } from "@/components/ui/bubble-section";
import { pascoa } from "@/lib/liturgia/calendario";
import { BOAS_ACOES_QUARESMA } from "@/lib/liturgia/tempos";

export function Quaresma() {
  const now = new Date(); now.setHours(12, 0, 0, 0);
  const cinzas = pascoa(now.getFullYear()); cinzas.setDate(cinzas.getDate() - 46);
  const dia = Math.min(39, Math.max(0, Math.round((now.getTime() - cinzas.getTime()) / 86400000)));
  return (
    <BubbleSection title="Caminho de 40 dias">
      <div className="rounded-2xl bg-primary/10 p-4 text-center">
        <p className="text-sm font-bold text-primary">Dia {dia + 1} de 40</p>
        <p className="mt-1 text-base font-bold text-foreground">{BOAS_ACOES_QUARESMA[dia]}</p>
      </div>
      <div className="mt-4 grid grid-cols-8 gap-1.5">
        {BOAS_ACOES_QUARESMA.map((a, i) => (
          <span key={i} title={a} className={`flex aspect-square items-center justify-center rounded-lg text-[11px] font-bold ${i < dia ? "bg-primary text-primary-foreground" : i === dia ? "bg-primary/20 text-primary ring-2 ring-primary" : "bg-muted text-muted-foreground"}`}>{i + 1}</span>
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">Cada dia, uma boa ação ou um pequeno sacrifício oferecido a Jesus.</p>
    </BubbleSection>
  );
}
