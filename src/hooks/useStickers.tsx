import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { novasFigurinhas, type Stats } from "@/lib/figurinhas/catalogo";

export type OwnedSticker = { sticker_id: string; unlocked_at: string; seen: boolean };

async function loadStats(uid: string, owned: number): Promise<Stats> {
  const db = supabase as any;
  const [p, r, s, a] = await Promise.all([
    db.from("user_progress").select("*").eq("user_id", uid).maybeSingle(),
    db.from("rosary_sessions").select("id", { count: "exact", head: true }).eq("user_id", uid),
    db.from("sacrament_progress").select("track").eq("user_id", uid),
    db.from("advent_wreath").select("id", { count: "exact", head: true }).eq("user_id", uid),
  ]);
  const pr = p.data ?? {};
  const steps = (s.data ?? []) as { track: string }[];
  return {
    games: pr.games_completed ?? 0, music: pr.ebooks_read ?? 0, coloring: pr.coloring_completed ?? 0,
    devotionals: pr.devotionals_completed ?? 0, chapters: pr.bible_chapters_read ?? 0, streak: pr.streak_days ?? 0,
    level: pr.level ?? 1, rosaries: r.count ?? 0, adventCandles: a.count ?? 0, stickers: owned,
    comunhaoSteps: steps.filter((x) => x.track === "comunhao").length, crismaSteps: steps.filter((x) => x.track === "crisma").length,
  };
}

/** Lê as figurinhas do usuário e grava as que ele acabou de merecer. */
export function useStickers() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["stickers", user?.id],
    enabled: !!user,
    staleTime: 20_000,
    queryFn: async (): Promise<OwnedSticker[]> => {
      const db = supabase as any;
      const { data, error } = await db.from("user_stickers").select("sticker_id, unlocked_at, seen").eq("user_id", user!.id);
      if (error) throw error;
      const owned = (data ?? []) as OwnedSticker[];
      const stats = await loadStats(user!.id, owned.length);
      const novas = novasFigurinhas(stats, new Set(owned.map((o) => o.sticker_id)));
      if (!novas.length) return owned;
      const { data: ins } = await db.from("user_stickers")
        .upsert(novas.map((id) => ({ user_id: user!.id, sticker_id: id })), { onConflict: "user_id,sticker_id", ignoreDuplicates: true })
        .select("sticker_id, unlocked_at, seen");
      return [...owned, ...((ins ?? []) as OwnedSticker[])];
    },
  });

  useEffect(() => {
    const h = () => qc.invalidateQueries({ queryKey: ["stickers"] });
    window.addEventListener("stickers:check", h);
    return () => window.removeEventListener("stickers:check", h);
  }, [qc]);

  const markSeen = async (ids: string[]) => {
    if (!user || !ids.length) return;
    qc.setQueryData<OwnedSticker[]>(["stickers", user.id], (old) => old?.map((o) => (ids.includes(o.sticker_id) ? { ...o, seen: true } : o)));
    await (supabase as any).from("user_stickers").update({ seen: true }).eq("user_id", user.id).in("sticker_id", ids);
  };

  return { owned: query.data ?? [], isLoading: query.isLoading, markSeen };
}
