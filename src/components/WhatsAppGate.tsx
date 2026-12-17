import { ReactNode, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { BubbleSection } from "@/components/ui/bubble-section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isValidPhone, maskPhone, normalizePhone } from "@/lib/whatsapp/phone";

type Status = "checking" | "needed" | "ok";

/** Pede o WhatsApp antes de liberar as telas, se o usuário ainda não tiver telefone. */
/** `afterGate` só aparece depois que o telefone existe, fora da área bloqueada (ex.: figurinha nova). */
export function WhatsAppGate({ children, afterGate }: { children: ReactNode; afterGate?: ReactNode }) {
  const { user } = useAuth();
  const [status, setStatus] = useState<Status>("checking");
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (sessionStorage.getItem(`phone-ok-${user.id}`)) { setStatus("ok"); return; }
    let alive = true;
    supabase.rpc("my_phone_status" as never).then(({ data, error }) => {
      if (!alive) return;
      // Em caso de falha de rede, não bloqueia o app.
      if (error) { setStatus("ok"); return; }
      if (data) sessionStorage.setItem(`phone-ok-${user.id}`, "1");
      setStatus(data ? "ok" : "needed");
    });
    return () => { alive = false; };
  }, [user]);

  useEffect(() => {
    if (status !== "needed") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [status]);

  if (status === "ok") return <>{children}{afterGate}</>;
  if (status === "checking") {
    return <div className="min-h-screen bg-background flex items-center justify-center"><div className="text-primary text-xl">Carregando...</div></div>;
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const phone = normalizePhone(value);
    if (!phone) { setError("Digite o DDD e o número completo."); return; }
    setSaving(true); setError(null);
    const { error } = await supabase.rpc("update_my_whatsapp", { _phone: phone });
    setSaving(false);
    if (error) { setError("Não foi possível salvar. Tente de novo."); return; }
    if (user) sessionStorage.setItem(`phone-ok-${user.id}`, "1");
    setStatus("ok");
  };

  return (
    <>
    <div aria-hidden="true" {...({ inert: "" } as Record<string, string>)}>{children}</div>
    <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
      <form onSubmit={save} className="w-full max-w-md">
        <BubbleSection title="Qual o seu WhatsApp?" as="h1">
          <label htmlFor="whatsapp" className="mb-2 block text-sm font-semibold">WhatsApp com DDD</label>
          <Input
            id="whatsapp" type="tel" inputMode="numeric" autoComplete="tel-national"
            placeholder="(83) 99999-9999" value={value} className="text-base"
            onChange={(e) => { setValue(maskPhone(e.target.value)); setError(null); }}
          />
          {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
          <p className="mt-3 text-sm text-muted-foreground">Usamos para enviar conteúdos do BíbliaToon. Você pode sair quando quiser.</p>
          <Button type="submit" className="mt-5 w-full" disabled={saving || !isValidPhone(value)}>
            {saving ? "Salvando..." : "Continuar"}
          </Button>
        </BubbleSection>
      </form>
    </div>
    </>
  );
}
