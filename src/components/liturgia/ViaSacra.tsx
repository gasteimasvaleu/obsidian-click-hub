import { useState } from "react";
import { ArrowNavButton } from "@/components/plataforma/BackArrowButton";
import { BubbleSection } from "@/components/ui/bubble-section";
import { ORACAO_VIA_SACRA, VIA_SACRA } from "@/lib/liturgia/tempos";

export function ViaSacra() {
  const [i, setI] = useState(0);
  const [titulo, texto] = VIA_SACRA[i];
  return (
    <BubbleSection title="Via-Sacra das Crianças">
      <p className="text-center text-sm font-bold text-primary">{i + 1}ª estação</p>
      <h3 className="mt-1 text-center text-xl font-black text-foreground">{titulo}</h3>
      <p className="mt-3 rounded-2xl bg-primary/10 p-3 text-center text-sm font-semibold text-foreground">{ORACAO_VIA_SACRA}</p>
      <p className="mt-3 text-center leading-relaxed text-foreground/90">{texto}</p>
      <div className="mt-5 flex items-center justify-between">
        <ArrowNavButton direction="left" label="Estação anterior" disabled={i === 0} onClick={() => setI(i - 1)} />
        <ArrowNavButton direction="right" label="Próxima estação" disabled={i === VIA_SACRA.length - 1} onClick={() => setI(i + 1)} />
      </div>
    </BubbleSection>
  );
}
