import { useEffect, useRef, useState } from "react";
import { BellOff, Clock, HeartHandshake, Moon, Sun, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { BubbleSection } from "@/components/ui/bubble-section";
import { Switch } from "@/components/ui/switch";
import { Icon3D } from "@/components/Icon3D";
import { cn } from "@/lib/utils";
import type { LembreteId, LembretesPrefs } from "@/lib/lembretes/plano";
import {
  carregarPrefs, lembretesDisponiveis, pedirPermissao, salvarPrefs, sincronizarLembretes, verPermissao, type Permissao,
} from "@/lib/lembretes/nativo";

const ITENS: { id: LembreteId; titulo: string; texto: string; icone: LucideIcon | "terco" }[] = [
  { id: "devocional", titulo: "Devocional do dia", texto: "Para começar o dia com Deus", icone: Sun },
  { id: "noite", titulo: "Oração da noite", texto: "Para rezar com as crianças antes de dormir", icone: Moon },
  { id: "terco", titulo: "Terço em família", texto: "Com os mistérios de cada dia", icone: "terco" },
  { id: "saudade", titulo: "Sentimos sua falta", texto: "Só se você ficar 3 dias sem abrir o app", icone: HeartHandshake },
];
const DIAS = [
  { curto: "D", nome: "Domingo" }, { curto: "S", nome: "Segunda-feira" }, { curto: "T", nome: "Terça-feira" },
  { curto: "Q", nome: "Quarta-feira" }, { curto: "Q", nome: "Quinta-feira" }, { curto: "S", nome: "Sexta-feira" },
  { curto: "S", nome: "Sábado" },
];

/** Profile card: which reminders the person wants, and when. Hidden where the phone can't send them. */
export function LembretesSection() {
  return lembretesDisponiveis() ? <Lembretes /> : null;
}

function Lembretes() {
  const [prefs, setPrefs] = useState<LembretesPrefs>(carregarPrefs);
  const [permissao, setPermissao] = useState<Permissao | null>(null);
  const espera = useRef<number>();

  // Also on return: the person may have just changed it in the phone's settings.
  useEffect(() => {
    const ver = () => {
      if (document.visibilityState !== "visible") return;
      verPermissao().then((p) => { setPermissao(p); if (p === "granted") sincronizarLembretes(true); }).catch(() => {});
    };
    ver();
    document.addEventListener("visibilitychange", ver);
    return () => document.removeEventListener("visibilitychange", ver);
  }, []);

  const mudar = (novo: LembretesPrefs) => {
    setPrefs(novo);
    salvarPrefs(novo);
    // The time wheel fires at every step: book only when it stops.
    window.clearTimeout(espera.current);
    espera.current = window.setTimeout(() => sincronizarLembretes(true), 500);
  };

  const ligar = async (id: LembreteId, on: boolean) => {
    if (on && permissao !== "granted") {
      const p = await pedirPermissao().catch(() => "denied" as const);
      setPermissao(p);
      if (p !== "granted") { toast.error("Para receber lembretes, libere as notificações nos ajustes do celular."); return; }
    }
    const atual = carregarPrefs();
    mudar({ ...atual, [id]: { ...atual[id], on } });
  };

  const trocarDia = (dia: number) => {
    const tem = prefs.terco.dias.includes(dia);
    if (tem && prefs.terco.dias.length === 1) return;
    mudar({ ...prefs, terco: { ...prefs.terco, dias: tem ? prefs.terco.dias.filter((d) => d !== dia) : [...prefs.terco.dias, dia].sort() } });
  };

  return (
    <BubbleSection title="Lembretes">
      <p className="text-sm text-muted-foreground">Escolha os avisos que quer receber no celular.</p>
      {permissao === "denied" && (
        <p role="status" className="mt-3 flex items-start gap-2 rounded-2xl bg-warning/10 p-3 text-sm text-foreground">
          <BellOff className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
          As notificações do BíbliaToon estão desligadas. Ligue nos ajustes do celular e volte aqui.
        </p>
      )}
      <ul className="mt-2 divide-y divide-border">
        {ITENS.map(({ id, titulo, texto, icone: Icone }) => {
          const on = permissao === "granted" && prefs[id].on;
          const pref = prefs[id];
          return (
            <li key={id} className="py-3 last:pb-0">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  {Icone === "terco" ? <Icon3D name="terco" className="size-7" /> : <Icone className="h-5 w-5" aria-hidden="true" />}
                </span>
                <label htmlFor={`lembrete-${id}`} className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-foreground">{titulo}</span>
                  <span className="block text-xs text-muted-foreground">{texto}</span>
                </label>
                <Switch id={`lembrete-${id}`} checked={on} disabled={permissao === null} onCheckedChange={(v) => ligar(id, v)} />
              </div>
              {on && "hora" in pref && id !== "saudade" && (
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 pl-[52px]">
                  <label className="flex h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm">
                    <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span className="sr-only">Horário de {titulo}</span>
                    <input
                      type="time" value={pref.hora} required
                      onChange={(e) => e.target.value && mudar({ ...prefs, [id]: { ...pref, hora: e.target.value } })}
                      className="bg-transparent text-base font-semibold text-foreground outline-none [&::-webkit-calendar-picker-indicator]:hidden"
                    />
                  </label>
                </div>
              )}
              {on && id === "terco" && (
                <div role="group" aria-label="Dias do terço" className="mt-3 flex justify-between gap-1">
                  {DIAS.map(({ curto, nome }, dia) => {
                    const ativo = prefs.terco.dias.includes(dia);
                    return (
                      <button key={nome} type="button" aria-label={nome} aria-pressed={ativo} onClick={() => trocarDia(dia)}
                        className="flex h-11 min-w-0 flex-1 items-center justify-center">
                        <span className={cn("flex aspect-square w-full max-w-9 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                          ativo ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>{curto}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </BubbleSection>
  );
}
