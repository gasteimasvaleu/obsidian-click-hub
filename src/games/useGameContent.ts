import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface GameContent<T> {
  title: string;
  content: T;
}

/** Title and content of a game of the `games` table. `null` id: the game lives in the app, nothing to load. */
export function useGameContent<T>(id: string | null) {
  const [game, setGame] = useState<GameContent<T> | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setGame(null);
    setFailed(false);
    if (!id) return;
    let cancelled = false;
    supabase.from("games").select("title, content_json").eq("id", id).single().then(({ data, error }) => {
      if (cancelled) return;
      if (error) {
        console.error("Erro ao carregar jogo:", error);
        setFailed(true);
      } else {
        setGame({ title: data.title, content: data.content_json as unknown as T });
      }
    });
    return () => { cancelled = true; };
  }, [id]);

  return { game, failed };
}
