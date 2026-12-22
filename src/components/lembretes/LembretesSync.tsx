import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { aoTocarLembrete, sincronizarLembretes } from "@/lib/lembretes/nativo";

const UMA_HORA = 60 * 60 * 1000;

/** Renews the phone reminders whenever the app is opened, and opens the right page when one is tapped. */
export function LembretesSync() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const logado = !!user;

  useEffect(() => aoTocarLembrete((rota) => navigate(rota)), [navigate]);

  useEffect(() => {
    if (loading) return;
    let ultima = Date.now();
    sincronizarLembretes(logado);
    const aoVoltar = () => {
      if (document.visibilityState !== "visible" || Date.now() - ultima < UMA_HORA) return;
      ultima = Date.now();
      sincronizarLembretes(logado);
    };
    document.addEventListener("visibilitychange", aoVoltar);
    return () => document.removeEventListener("visibilitychange", aoVoltar);
  }, [logado, loading]);

  return null;
}
