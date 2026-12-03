import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { BubbleSection } from "@/components/ui/bubble-section";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { semanaAdvento, adventoInicio } from "@/lib/liturgia/calendario";
import { VELAS_ADVENTO } from "@/lib/liturgia/tempos";
import { checkStickers } from "@/lib/figurinhas/imagens";

const COR = { roxo: "hsl(275 55% 45%)", rosa: "hsl(330 70% 70%)" };

function Vela({ cor, acesa, x }: { cor: string; acesa: boolean; x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {acesa && (
        <motion.ellipse cx="0" cy="38" rx="7" ry="13" fill="url(#chama)" style={{ originY: "100%" }}
          animate={{ scaleY: [1, 1.15, 0.92, 1.08, 1], scaleX: [1, 0.9, 1.05, 0.95, 1] }} transition={{ duration: 1.2, repeat: Infinity }} />
      )}
      {acesa && <circle cx="0" cy="40" r="22" fill="hsl(45 100% 70% / 0.25)" />}
      <line x1="0" y1="50" x2="0" y2="56" stroke="hsl(25 30% 20%)" strokeWidth="2" />
      <rect x="-11" y="56" width="22" height="74" rx="4" fill={cor} stroke="hsl(25 40% 20%)" strokeWidth="2" />
      <rect x="-7" y="60" width="4" height="60" rx="2" fill="white" opacity=".25" />
    </g>
  );
}

export function AdventWreath() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const now = new Date();
  const year = adventoInicio(now.getFullYear()) <= now ? now.getFullYear() : now.getFullYear() - 1;
  const semana = semanaAdvento(now) ?? 0;
  const [lida, setLida] = useState<number | null>(null);

  const { data: acesas = [] } = useQuery({
    queryKey: ["advent_wreath", user?.id, year], enabled: !!user,
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("advent_wreath").select("week").eq("user_id", user!.id).eq("year", year);
      if (error) throw error;
      return (data ?? []).map((r: any) => r.week as number);
    },
  });
  const acender = useMutation({
    mutationFn: async (week: number) => {
      const { error } = await (supabase as any).from("advent_wreath").insert({ user_id: user!.id, year, week });
      if (error) throw error;
    },
    onSuccess: (_, week) => { setLida(week); qc.invalidateQueries({ queryKey: ["advent_wreath"] }); checkStickers(); },
    onError: () => toast.error("Não foi possível acender a vela. Tente de novo."),
  });

  const proxima = VELAS_ADVENTO.find((v) => v.semana <= semana && !acesas.includes(v.semana));
  const mostrar = VELAS_ADVENTO.find((v) => v.semana === (lida ?? proxima?.semana ?? Math.max(0, ...acesas)));

  return (
    <BubbleSection title="Coroa do Advento">
      <svg viewBox="0 0 300 200" className="mx-auto w-full max-w-sm" role="img" aria-label={`Coroa do Advento com ${acesas.length} velas acesas`}>
        <defs>
          <radialGradient id="chama" cx="50%" cy="70%" r="60%"><stop offset="0%" stopColor="#FFF7C2" /><stop offset="55%" stopColor="#FFC93C" /><stop offset="100%" stopColor="#FF7A00" /></radialGradient>
        </defs>
        <ellipse cx="150" cy="150" rx="135" ry="38" fill="hsl(140 45% 30%)" stroke="hsl(140 50% 18%)" strokeWidth="3" />
        <ellipse cx="150" cy="146" rx="95" ry="22" fill="hsl(140 40% 42%)" />
        {[30, 70, 230, 270, 110, 190].map((x, i) => <circle key={i} cx={x} cy={i < 4 ? 160 : 175} r="6" fill="hsl(0 70% 50%)" />)}
        {VELAS_ADVENTO.map((v, i) => <Vela key={v.semana} cor={COR[v.cor]} acesa={acesas.includes(v.semana)} x={[60, 120, 180, 240][i]} />)}
      </svg>
      <div className="mt-3 text-center">
        {proxima ? (
          <button type="button" disabled={acender.isPending} onClick={() => acender.mutate(proxima.semana)}
            className="rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground shadow-md disabled:opacity-60">
            Acender a {proxima.nome}
          </button>
        ) : (
          <p className="text-sm font-semibold text-muted-foreground">
            {acesas.length >= 4 ? "Todas as velas estão acesas. Feliz Natal!" : "Volte no próximo domingo para acender a próxima vela."}
          </p>
        )}
      </div>
      {mostrar && acesas.includes(mostrar.semana) && (
        <div className="mt-4 rounded-2xl bg-primary/10 p-4">
          <p className="mb-1 text-sm font-bold text-primary">{mostrar.semana}ª semana · {mostrar.nome}</p>
          <p className="leading-relaxed text-foreground/90">{mostrar.oracao}</p>
        </div>
      )}
    </BubbleSection>
  );
}
