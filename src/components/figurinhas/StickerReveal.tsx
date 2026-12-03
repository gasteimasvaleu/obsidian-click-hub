import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import { Button } from "@/components/ui/button";
import { useStickers } from "@/hooks/useStickers";
import { FIGURINHAS } from "@/lib/figurinhas/catalogo";
import { imagemFigurinha } from "@/lib/figurinhas/imagens";

/** Mostra, uma de cada vez, as figurinhas recém-ganhas, com animação e confete. */
export function StickerReveal() {
  const { owned, markSeen } = useStickers();
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const queue = useMemo(() => owned.filter((o) => !o.seen).map((o) => FIGURINHAS.find((f) => f.id === o.sticker_id)).filter(Boolean), [owned]);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const current = queue.find((f) => !dismissed.includes(f!.id));

  useEffect(() => {
    if (!current || reduce) return;
    const t = setTimeout(() => {
      const colors = ["#8B5CF6", "#F59E0B", "#EC4899", "#10B981", "#3B82F6"];
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.55 }, colors, zIndex: 10001 });
      confetti({ particleCount: 60, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, colors, zIndex: 10001 });
      confetti({ particleCount: 60, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, colors, zIndex: 10001 });
    }, 650);
    return () => clearTimeout(t);
  }, [current?.id, reduce]);

  const close = (goAlbum = false, all = false) => {
    if (!current) return;
    const ids = all ? queue.map((f) => f!.id) : [current.id];
    setDismissed((d) => [...d, ...ids]);
    markSeen(ids);
    if (goAlbum) navigate("/profile?aba=figurinhas");
  };
  const rest = queue.filter((f) => !dismissed.includes(f!.id)).length;

  return (
    <AnimatePresence>
      {current && (
        <motion.div key={current.id} role="dialog" aria-modal="true" aria-label={`Nova figurinha: ${current.nome}`}
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-foreground/50 p-6 backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="relative w-full max-w-sm rounded-3xl border border-border bg-card p-6 text-center shadow-2xl"
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", damping: 18 }}>
            <p className="text-xs font-bold uppercase tracking-widest text-primary">Nova figurinha!</p>
            <div className="relative mx-auto my-4 h-56 w-56">
              <motion.div aria-hidden className="absolute inset-0 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.45),transparent_70%)]"
                animate={reduce ? {} : { scale: [0.8, 1.15, 0.95, 1.1], opacity: [0, 1, 0.7, 1] }} transition={{ duration: 2.4, repeat: Infinity, repeatType: "mirror" }} />
              <motion.img src={imagemFigurinha(current.id)} alt={current.nome} className="relative h-full w-full object-contain drop-shadow-xl"
                initial={reduce ? { opacity: 0 } : { scale: 0, rotateY: 720, rotate: -20 }}
                animate={reduce ? { opacity: 1 } : { scale: [0, 1.2, 1], rotateY: 0, rotate: 0 }}
                transition={{ duration: 1.1, ease: "easeOut" }} />
            </div>
            <h2 className="text-2xl font-black text-foreground">{current.nome}</h2>
            <p className="mt-1 text-sm text-muted-foreground">Você completou: {current.dica.toLowerCase()}</p>
            <div className="mt-6 flex flex-col gap-2">
              <Button onClick={() => close(false)}>{rest > 1 ? `Próxima (${rest - 1})` : "Continuar"}</Button>
              <Button variant="outline" onClick={() => close(true, true)}>Ver no álbum</Button>
              {rest > 2 && <button type="button" className="text-xs font-semibold text-muted-foreground underline" onClick={() => close(false, true)}>Pular todas</button>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
