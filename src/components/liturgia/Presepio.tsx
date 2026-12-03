import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BubbleSection } from "@/components/ui/bubble-section";
import { PECAS_PRESEPIO } from "@/lib/liturgia/tempos";

const files = import.meta.glob("@/assets/presepio/*.webp", { eager: true, import: "default" }) as Record<string, string>;
const img = (id: string) => Object.entries(files).find(([k]) => k.endsWith(`/${id}.webp`))?.[1] ?? "";
// posição de cada peça na cena (% da largura/altura)
const POS: Record<string, string> = {
  estabulo: "left-[25%] top-[8%] w-[50%]", estrela: "left-[44%] top-0 w-[12%]", jose: "left-[52%] top-[38%] w-[16%]",
  maria: "left-[32%] top-[42%] w-[16%]", manjedoura: "left-[41%] top-[58%] w-[18%]", anjo: "left-[4%] top-[5%] w-[18%]",
  pastor: "left-[6%] top-[48%] w-[17%]", "reis-magos": "right-[2%] top-[46%] w-[26%]",
};

export function Presepio() {
  const key = `presepio-${new Date().getFullYear()}`;
  const [postas, setPostas] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; } });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(postas)); }, [key, postas]);
  const proxima = PECAS_PRESEPIO.find((p) => !postas.includes(p.id));
  const ultima = PECAS_PRESEPIO.find((p) => p.id === postas[postas.length - 1]);

  return (
    <BubbleSection title="Monte o Presépio">
      <div className="relative mx-auto aspect-[4/3] w-full max-w-md overflow-hidden rounded-2xl bg-gradient-to-b from-[hsl(230_50%_25%)] to-[hsl(35_45%_70%)]">
        {PECAS_PRESEPIO.filter((p) => postas.includes(p.id)).map((p) => (
          <motion.img key={p.id} src={img(p.id)} alt={p.nome} className={`absolute ${POS[p.id]}`}
            initial={{ y: -60, opacity: 0, scale: 0.6 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ type: "spring", damping: 12 }} />
        ))}
      </div>
      {ultima && <p className="mt-3 text-center text-sm text-foreground/90"><b>{ultima.nome}:</b> {ultima.texto}</p>}
      <div className="mt-4 text-center">
        {proxima ? (
          <button type="button" onClick={() => setPostas((p) => [...p, proxima.id])} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-bold text-primary-foreground shadow-md">
            <img src={img(proxima.id)} alt="" className="h-7 w-7 object-contain" /> Colocar: {proxima.nome}
          </button>
        ) : (
          <div>
            <p className="font-bold text-primary">Presépio completo! Feliz Natal!</p>
            <button type="button" onClick={() => setPostas([])} className="mt-2 text-xs font-semibold text-muted-foreground underline">Montar de novo</button>
          </div>
        )}
      </div>
    </BubbleSection>
  );
}
