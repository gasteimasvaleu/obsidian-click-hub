import { useState } from "react";
import { Lock } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { useStickers } from "@/hooks/useStickers";
import { FIGURINHAS, type Figurinha } from "@/lib/figurinhas/catalogo";
import { imagemFigurinha } from "@/lib/figurinhas/imagens";

export function StickerAlbum() {
  const { owned, isLoading } = useStickers();
  const [open, setOpen] = useState<Figurinha | null>(null);
  const have = new Set(owned.map((o) => o.sticker_id));
  const n = FIGURINHAS.filter((f) => have.has(f.id)).length;

  return (
    <div>
      <div className="mb-4 rounded-2xl border border-border bg-card p-3">
        <p className="mb-2 text-center text-sm font-bold text-foreground">{isLoading ? "Carregando..." : `${n} de ${FIGURINHAS.length} figurinhas`}</p>
        <Progress value={(n / FIGURINHAS.length) * 100} className="h-2" />
      </div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {FIGURINHAS.map((f) => {
          const ok = have.has(f.id);
          return (
            <button key={f.id} type="button" disabled={!ok} onClick={() => setOpen(f)} aria-label={ok ? f.nome : `Bloqueada: ${f.dica}`}
              className={`flex flex-col items-center rounded-2xl border p-2 text-center transition ${ok ? "border-primary/30 bg-card hover:-translate-y-0.5 hover:shadow-md" : "border-dashed border-border bg-muted/40"}`}>
              <div className="relative aspect-square w-full">
                <img src={imagemFigurinha(f.id)} alt="" loading="lazy" className={`h-full w-full object-contain ${ok ? "" : "opacity-15 brightness-0"}`} />
                {!ok && <Lock className="absolute inset-0 m-auto h-5 w-5 text-muted-foreground" aria-hidden />}
              </div>
              <p className={`mt-1 line-clamp-2 text-[11px] font-semibold leading-tight ${ok ? "text-foreground" : "text-muted-foreground"}`}>{ok ? f.nome : f.dica}</p>
            </button>
          );
        })}
      </div>
      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent className="max-w-sm">
          {open && (
            <>
              <img src={imagemFigurinha(open.id)} alt="" className="mx-auto h-56 w-56 object-contain" />
              <DialogHeader>
                <DialogTitle className="text-center text-2xl font-black">{open.nome}</DialogTitle>
                <DialogDescription className="text-center font-semibold text-primary">Festa: {open.festa}</DialogDescription>
              </DialogHeader>
              <p className="text-center leading-relaxed text-foreground/90">{open.historia}</p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
