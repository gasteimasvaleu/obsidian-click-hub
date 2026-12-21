import { cn } from "@/lib/utils";
import amigo from "@/assets/more-menu/amigo-divino.png";
import biblia from "@/assets/more-menu/biblia.png";
import bibliafy from "@/assets/more-menu/bibliafy.png";
import colorir from "@/assets/more-menu/colorir.png";
import comunidade from "@/assets/more-menu/comunidade.png";
import devocional from "@/assets/more-menu/devocional.png";
import estudo from "@/assets/more-menu/estudo-biblico.png";
import games from "@/assets/more-menu/games.png";
import guiaPais from "@/assets/more-menu/guia-pais.png";
import liturgia from "@/assets/more-menu/liturgia.png";
import oracoes from "@/assets/more-menu/oracoes.png";
import perfil from "@/assets/more-menu/perfil.png";
import politica from "@/assets/more-menu/politica-familia.png";
import sacramentos from "@/assets/more-menu/sacramentos.webp";
import sobre from "@/assets/more-menu/sobre.png";
import terco from "@/assets/more-menu/terco.png";
import termos from "@/assets/more-menu/termos.png";

/** Current pictures, used until the 3D glass .webp of the same name exists. */
const FALLBACK = {
  "amigo-divino": amigo,
  biblia,
  bibliafy,
  colorir,
  comunidade,
  devocional,
  "estudo-biblico": estudo,
  games,
  "guia-pais": guiaPais,
  liturgia,
  oracoes,
  perfil,
  "politica-familia": politica,
  sacramentos,
  sobre,
  terco,
  termos,
} as const;

export type Icon3DName = keyof typeof FALLBACK;

/** 3D glass icons: drop <name>.webp (512×512, transparent) in src/assets/icons-3d/ and it is used automatically. */
const GLASS = import.meta.glob<string>("/src/assets/icons-3d/*.webp", { eager: true, import: "default" });

function icon3DSrc(name: Icon3DName): string {
  return GLASS[`/src/assets/icons-3d/${name}.webp`] ?? FALLBACK[name];
}

/** The app's 3D area icon. Everywhere else the app uses lucide icons. */
export function Icon3D({ name, className, loading = "lazy" }: { name: Icon3DName; className?: string; loading?: "lazy" | "eager" }) {
  return (
    <img
      src={icon3DSrc(name)}
      alt=""
      aria-hidden="true"
      loading={loading}
      draggable={false}
      width={40}
      height={40}
      className={cn("size-10 shrink-0 object-contain", className)}
    />
  );
}
