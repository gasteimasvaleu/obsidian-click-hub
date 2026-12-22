import { Capacitor } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";
import { ehLembrete, lerPrefs, montarPlano, type LembretesPrefs } from "./plano";

const CHAVE = "lembretes";
const CANAL = "lembretes";

export type Permissao = "granted" | "denied" | "prompt";

/** Only in store versions that include the notifications part; the website and older versions show nothing. */
export const lembretesDisponiveis = () =>
  Capacitor.isNativePlatform() && Capacitor.isPluginAvailable("LocalNotifications");

export const carregarPrefs = (): LembretesPrefs => lerPrefs(localStorage.getItem(CHAVE));
export const salvarPrefs = (prefs: LembretesPrefs) => localStorage.setItem(CHAVE, JSON.stringify(prefs));

const simplificar = (p: string): Permissao => (p === "granted" || p === "denied" ? p : "prompt");
export const verPermissao = async () => simplificar((await LocalNotifications.checkPermissions()).display);
export const pedirPermissao = async () => simplificar((await LocalNotifications.requestPermissions()).display);

async function refazer(logado: boolean) {
  const pendentes = (await LocalNotifications.getPending()).notifications.filter((n) => ehLembrete(n.id));
  if (pendentes.length) await LocalNotifications.cancel({ notifications: pendentes.map(({ id }) => ({ id })) });
  if (!logado || (await verPermissao()) !== "granted") return;

  const plano = montarPlano(carregarPrefs(), new Date());
  if (!plano.length) return;
  if (Capacitor.getPlatform() === "android")
    await LocalNotifications.createChannel({ id: CANAL, name: "Lembretes", description: "Devocional, orações e terço", importance: 3 });
  await LocalNotifications.schedule({
    notifications: plano.map(({ id, title, body, at, rota }) => ({
      id, title, body,
      schedule: { at, allowWhileIdle: true },
      channelId: CANAL,
      smallIcon: "ic_stat_lembrete",
      iconColor: "#7C1FE8",
      extra: { rota },
    })),
  });
}

let fila: Promise<void> = Promise.resolve();
/** Clears our waiting notices and books the next ones. One at a time, so two calls never mix. */
export function sincronizarLembretes(logado: boolean): Promise<void> {
  if (!lembretesDisponiveis()) return Promise.resolve();
  fila = fila.then(() => refazer(logado)).catch((e) => console.warn("Lembretes não agendados:", e));
  return fila;
}

/** Calls back with the page of the tapped notice, also when the tap opened the app. Returns the clean-up. */
export function aoTocarLembrete(abrir: (rota: string) => void): () => void {
  if (!lembretesDisponiveis()) return () => {};
  const ouvinte = LocalNotifications.addListener("localNotificationActionPerformed", ({ actionId, notification }) => {
    const rota = notification.extra?.rota;
    if (actionId === "tap" && typeof rota === "string" && rota.startsWith("/")) abrir(rota);
  });
  return () => { ouvinte.then((o) => o.remove()); };
}
