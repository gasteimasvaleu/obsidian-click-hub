import { useState } from "react";
import { ArrowNavButton } from "@/components/plataforma/BackArrowButton";
import { BubbleSection } from "@/components/ui/bubble-section";
import { diaLiturgico, gradeDoMes, rotuloTempo } from "@/lib/liturgia/calendario";
import { colorSwatch, isoDate } from "@/lib/liturgia/normalize";

const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

export function LiturgicalCalendar({ onOpenDay }: { onOpenDay: (iso: string) => void }) {
  const now = new Date();
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() + 1 });
  const [sel, setSel] = useState<Date>(now);
  const todayIso = isoDate(now);
  const dias = gradeDoMes(ym.y, ym.m);
  const shift = (n: number) => setYm(({ y, m }) => { const d = new Date(y, m - 1 + n, 1); return { y: d.getFullYear(), m: d.getMonth() + 1 }; });
  const l = diaLiturgico(sel);
  const diff = Math.round((new Date(isoDate(sel) + "T12:00:00").getTime() - new Date(todayIso + "T12:00:00").getTime()) / 86400000);
  const titulo = new Date(ym.y, ym.m - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <ArrowNavButton direction="left" label="Mês anterior" onClick={() => shift(-1)} />
        <ArrowNavButton direction="right" label="Próximo mês" onClick={() => shift(1)} />
      </div>
      <BubbleSection title={titulo.charAt(0).toUpperCase() + titulo.slice(1)}>
        <div className="grid grid-cols-7 gap-1 text-center">
          {SEMANA.map((s, i) => <span key={i} className="pb-1 text-xs font-bold text-muted-foreground">{s}</span>)}
          {dias.map((d, i) => {
            if (!d) return <span key={i} />;
            const dl = diaLiturgico(d), iso = isoDate(d), isSel = iso === isoDate(sel);
            return (
              <button key={i} type="button" onClick={() => setSel(d)} aria-label={`${d.getDate()}: ${dl.festa ?? rotuloTempo(dl)}`}
                className={`flex aspect-square flex-col items-center justify-center rounded-xl text-sm transition ${isSel ? "bg-primary text-primary-foreground" : iso === todayIso ? "bg-primary/10 font-bold text-primary" : "text-foreground hover:bg-muted"}`}>
                <span className={dl.festa ? "font-black" : ""}>{d.getDate()}</span>
                <span className="mt-0.5 h-2 w-2 rounded-full border border-border" style={{ background: colorSwatch(dl.cor) }} />
              </button>
            );
          })}
        </div>
        <div className="mt-4 rounded-2xl bg-muted/50 p-4 text-center">
          <p className="text-sm font-semibold capitalize text-muted-foreground">{sel.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</p>
          <p className="mt-1 flex items-center justify-center gap-2 font-bold text-foreground">
            <span className="h-3 w-3 rounded-full border border-border" style={{ background: colorSwatch(l.cor) }} />
            {l.festa ?? rotuloTempo(l)}
          </p>
          {l.festa && <p className="text-xs text-muted-foreground">{rotuloTempo(l)}</p>}
          {Math.abs(diff) <= 7 ? (
            <button type="button" onClick={() => onOpenDay(isoDate(sel))} className="mt-3 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">Ver leituras do dia</button>
          ) : (
            <p className="mt-2 text-xs text-muted-foreground">As leituras ficam disponíveis até 7 dias antes ou depois de hoje.</p>
          )}
        </div>
      </BubbleSection>
    </>
  );
}
