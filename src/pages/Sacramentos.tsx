import { useState } from "react";
import { PageContainer } from "@/components/layout/Page";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Award, Check, Lock } from "lucide-react";
import { toast } from "sonner";
import { FuturisticNavbar } from "@/components/FuturisticNavbar";
import { SectionHeader } from "@/components/plataforma/CourseCarousel";
import { BubbleSection, SPLIT_BAR } from "@/components/ui/bubble-section";
import { ArrowNavButton } from "@/components/plataforma/BackArrowButton";
import { GlassCard } from "@/components/GlassCard";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { TRILHAS, aprovado, etapaLiberada, type Trilha } from "@/lib/sacramentos/conteudo";
import { checkStickers } from "@/lib/figurinhas/imagens";
import sacramentosTopoVideo from "@/assets/sacramentos/sacramentos-topo.mp4.asset.json";

function baixarCertificado(nome: string, trilha: string) {
  const c = document.createElement("canvas"); c.width = 1600; c.height = 1130;
  const x = c.getContext("2d")!;
  x.fillStyle = "#FBFAFF"; x.fillRect(0, 0, 1600, 1130);
  x.strokeStyle = "#7C3AED"; x.lineWidth = 18; x.strokeRect(40, 40, 1520, 1050);
  x.strokeStyle = "#F59E0B"; x.lineWidth = 4; x.strokeRect(75, 75, 1450, 980);
  x.textAlign = "center"; x.fillStyle = "#7C3AED"; x.font = "900 84px sans-serif"; x.fillText("CERTIFICADO", 800, 250);
  x.fillStyle = "#334155"; x.font = "36px sans-serif"; x.fillText("O BíbliaToon Club certifica que", 800, 380);
  x.fillStyle = "#1E1B4B"; x.font = "900 76px sans-serif"; x.fillText(nome || "Nome da criança", 800, 500);
  x.fillStyle = "#334155"; x.font = "36px sans-serif";
  x.fillText(`concluiu com alegria a preparação para a ${trilha}`, 800, 610);
  x.fillText("no aplicativo BíbliaToon Club.", 800, 665);
  x.fillStyle = "#7C3AED"; x.font = "italic 34px serif"; x.fillText("\"Deixai vir a mim as criancinhas\" (Mc 10,14)", 800, 800);
  x.fillStyle = "#64748B"; x.font = "28px sans-serif"; x.fillText(new Date().toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" }), 800, 960);
  const a = document.createElement("a"); a.download = `certificado-${trilha.toLowerCase().replace(/\s+/g, "-")}.png`; a.href = c.toDataURL("image/png"); a.click();
}

const Sacramentos = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const trilha: Trilha = params.get("trilha") === "crisma" ? "crisma" : "comunhao";
  const [aberta, setAberta] = useState<number | null>(null);
  const [respostas, setRespostas] = useState<Record<number, number>>({});
  const [enviado, setEnviado] = useState(false);
  const [nome, setNome] = useState("");
  const t = TRILHAS[trilha];

  const { data: feitas = [] } = useQuery({
    queryKey: ["sacrament_progress", user?.id], enabled: !!user,
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("sacrament_progress").select("track, step").eq("user_id", user!.id);
      if (error) throw error;
      return data as { track: Trilha; step: number }[];
    },
  });
  const concluidas = feitas.filter((f) => f.track === trilha).map((f) => f.step);
  const completa = concluidas.length >= t.etapas.length;

  const salvar = useMutation({
    mutationFn: async ({ step, score }: { step: number; score: number }) => {
      const { error } = await (supabase as any).from("sacrament_progress")
        .upsert({ user_id: user!.id, track: trilha, step, quiz_score: score }, { onConflict: "user_id,track,step" });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["sacrament_progress"] }); checkStickers(); },
    onError: () => toast.error("Não foi possível salvar. Tente de novo."),
  });

  const trocar = (k: Trilha) => { setAberta(null); setParams({ trilha: k }, { replace: true }); };
  const abrir = (i: number) => { setAberta(i); setRespostas({}); setEnviado(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const etapa = aberta !== null ? t.etapas[aberta] : null;
  const acertos = etapa ? etapa.quiz.filter((q, i) => respostas[i] === q.correta).length : 0;

  const enviar = () => {
    setEnviado(true);
    if (aberta !== null && aprovado(acertos)) salvar.mutate({ step: aberta, score: acertos });
  };

  return (
    <div className="min-h-screen bg-background relative">
      <FuturisticNavbar />
      <PageContainer>
        <GlassCard className="mb-6 w-full overflow-hidden p-0">
          <video src={sacramentosTopoVideo.url} className="aspect-video h-auto w-full object-cover" autoPlay loop muted playsInline
            onError={(e) => (e.target as HTMLVideoElement).classList.add("hidden")} />
          <p className="p-4 text-sm leading-relaxed text-foreground/90">Uma preparação em etapas para viver os sacramentos com alegria. Leia junto com a criança, rezem e respondam o quiz para abrir a próxima etapa.</p>
        </GlassCard>
        <SectionHeader title="Primeira Comunhão e Crisma" description={t.descricao} />

        <div className={`${SPLIT_BAR} mb-6`} role="tablist">
          {(Object.keys(TRILHAS) as Trilha[]).map((k) => (
            <button key={k} type="button" role="tab" aria-selected={trilha === k} onClick={() => trocar(k)}
              className={`flex flex-1 items-center justify-center py-3 text-xs font-semibold sm:text-sm ${trilha === k ? "bg-primary text-primary-foreground" : "text-foreground"}`}>
              {TRILHAS[k].nome}
            </button>
          ))}
        </div>

        {etapa && aberta !== null ? (
          <>
            <div className="mb-4"><ArrowNavButton direction="left" label="Voltar às etapas" onClick={() => setAberta(null)} /></div>
            <BubbleSection title={`${aberta + 1}. ${etapa.titulo}`}>
              <p className="leading-relaxed text-foreground/90">{etapa.texto}</p>
              <div className="mt-4 rounded-2xl border border-border bg-muted/50 p-3">
                <p className="text-xs font-bold uppercase text-primary">Para os pais</p>
                <p className="text-sm text-foreground/90">{etapa.dicaPais}</p>
              </div>
              <div className="mt-3 rounded-2xl bg-primary/10 p-3">
                <p className="text-xs font-bold uppercase text-primary">Vamos rezar</p>
                <p className="text-sm font-semibold text-foreground">{etapa.oracao}</p>
              </div>
            </BubbleSection>
            <BubbleSection title="Quiz">
              <div className="space-y-5">
                {etapa.quiz.map((q, qi) => (
                  <fieldset key={qi}>
                    <legend className="mb-2 font-bold text-foreground">{qi + 1}. {q.pergunta}</legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {q.opcoes.map((o, oi) => {
                        const sel = respostas[qi] === oi;
                        const cls = enviado ? (oi === q.correta ? "border-success bg-success/15" : sel ? "border-destructive bg-destructive/10" : "border-border") : sel ? "border-primary bg-primary/10" : "border-border";
                        return (
                          <button key={oi} type="button" disabled={enviado} onClick={() => setRespostas((r) => ({ ...r, [qi]: oi }))}
                            className={`rounded-xl border-2 px-3 py-2.5 text-left text-sm font-medium text-foreground transition ${cls}`}>{o}</button>
                        );
                      })}
                    </div>
                  </fieldset>
                ))}
              </div>
              {!enviado ? (
                <button type="button" disabled={Object.keys(respostas).length < etapa.quiz.length} onClick={enviar}
                  className="mt-6 w-full rounded-full bg-primary py-3 font-bold text-primary-foreground disabled:opacity-50">Conferir respostas</button>
              ) : aprovado(acertos) ? (
                <div className="mt-6 text-center">
                  <p className="text-lg font-black text-primary">Muito bem! {acertos} de 5 certas.</p>
                  <button type="button" onClick={() => (aberta + 1 < t.etapas.length ? abrir(aberta + 1) : setAberta(null))}
                    className="mt-3 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">{aberta + 1 < t.etapas.length ? "Próxima etapa" : "Ver certificado"}</button>
                </div>
              ) : (
                <div className="mt-6 text-center">
                  <p className="font-bold text-foreground">Você acertou {acertos} de 5. Precisa de 4 para avançar.</p>
                  <button type="button" onClick={() => { setRespostas({}); setEnviado(false); }} className="mt-3 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">Tentar de novo</button>
                </div>
              )}
            </BubbleSection>
          </>
        ) : (
          <>
            <div className="mb-6 rounded-2xl border border-border bg-card p-3">
              <p className="mb-2 text-center text-sm font-bold text-foreground">{concluidas.length} de {t.etapas.length} etapas concluídas</p>
              <Progress value={(concluidas.length / t.etapas.length) * 100} className="h-2" />
            </div>
            <div className="space-y-3">
              {t.etapas.map((e, i) => {
                const livre = etapaLiberada(concluidas, i), feita = concluidas.includes(i);
                return (
                  <button key={i} type="button" disabled={!livre} onClick={() => abrir(i)}
                    className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition ${livre ? "border-border bg-card hover:shadow-md" : "border-dashed border-border bg-muted/40"}`}>
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-black ${feita ? "bg-success text-white" : livre ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                      {feita ? <Check className="h-5 w-5" /> : livre ? i + 1 : <Lock className="h-4 w-4" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block font-bold ${livre ? "text-foreground" : "text-muted-foreground"}`}>{e.titulo}</span>
                      <span className="block text-xs text-muted-foreground">{feita ? "Concluída" : livre ? "Toque para começar" : "Conclua a etapa anterior"}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            {completa && (
              <div className="mt-6">
                <BubbleSection title="Certificado">
                  <div className="text-center">
                    <Award className="mx-auto h-12 w-12 text-primary" />
                    <p className="mt-2 font-bold text-foreground">Parabéns! A preparação para a {t.nome} foi concluída.</p>
                    <Input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome da criança" className="mx-auto mt-4 max-w-xs text-center text-base" aria-label="Nome da criança" />
                    <button type="button" disabled={!nome.trim()} onClick={() => baixarCertificado(nome.trim(), t.nome)}
                      className="mt-3 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground disabled:opacity-50">Baixar certificado</button>
                  </div>
                </BubbleSection>
              </div>
            )}
          </>
        )}
      </PageContainer>
    </div>
  );
};
export default Sacramentos;
