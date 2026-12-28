import type { Icon3DName } from "@/lib/icons3d";
import type { DiaLiturgico, Tempo } from "./calendario";

const POR_TEMPO: Record<Tempo, Icon3DName> = {
  "Advento": "tempo-advento",
  "Natal": "tempo-natal",
  "Quaresma": "tempo-quaresma",
  "Semana Santa": "tempo-semana-santa",
  "Páscoa": "tempo-pascoa",
  "Tempo Comum": "tempo-comum",
};

export const POR_FESTA: Record<string, Icon3DName> = {
  "Santa Maria, Mãe de Deus": "tempo-nossa-senhora",
  "Epifania do Senhor": "tempo-epifania",
  "Batismo do Senhor": "tempo-batismo",
  "Apresentação do Senhor": "tempo-apresentacao",
  "Quarta-feira de Cinzas": "tempo-cinzas",
  "São José": "tempo-sao-jose",
  "Anunciação do Senhor": "tempo-anunciacao",
  "Domingo de Ramos": "tempo-ramos",
  "Quinta-feira Santa": "tempo-ceia",
  "Sexta-feira da Paixão": "tempo-paixao",
  "Sábado Santo": "tempo-sepulcro",
  "Domingo de Páscoa": "tempo-ressurreicao",
  "Ascensão do Senhor": "tempo-ascensao",
  "Pentecostes": "tempo-pentecostes",
  "Santíssima Trindade": "tempo-trindade",
  "Corpus Christi": "tempo-corpus-christi",
  "Sagrado Coração de Jesus": "tempo-sagrado-coracao",
  "Nascimento de São João Batista": "tempo-batismo",
  "São Pedro e São Paulo": "tempo-sao-pedro",
  "Transfiguração do Senhor": "tempo-transfiguracao",
  "Assunção de Nossa Senhora": "tempo-nossa-senhora",
  "São Miguel, Gabriel e Rafael": "tempo-arcanjos",
  "São Francisco de Assis": "tempo-sao-francisco",
  "Nossa Senhora Aparecida": "tempo-aparecida",
  "Todos os Santos": "tempo-todos-santos",
  "Fiéis Defuntos": "tempo-finados",
  "Cristo Rei": "tempo-cristo-rei",
  "Imaculada Conceição": "tempo-nossa-senhora",
  "Nossa Senhora de Guadalupe": "tempo-guadalupe",
  "Natal do Senhor": "tempo-natal",
};

/** Ícone da festa de hoje; sem festa (ou sem desenho próprio), o do tempo. */
export const iconeDoDia = (l: DiaLiturgico): Icon3DName => (l.festa && POR_FESTA[l.festa]) || POR_TEMPO[l.tempo];
