/** One name per picture in src/assets/icons-3d/<name>.webp (checked by icons3d.test.ts). */
export const ICON_NAMES = [
  "amigo-divino", "biblia", "bibliafy", "colorir", "comunidade", "devocional", "estudo-biblico", "games", "guia-pais",
  "liturgia", "oracoes", "perfil", "politica-familia", "sacramentos", "sobre", "terco", "termos",
  "acao-abrir-link", "acao-baixar", "acao-camera", "acao-comentar", "acao-compartilhar", "acao-copiar",
  "acao-curtir", "acao-dica", "acao-editar", "acao-enviar", "acao-excluir", "acao-explicar", "acao-favoritar",
  "acao-foto", "acao-gerar", "acao-perguntas", "acao-recomecar", "acao-salvar", "arquivo-documento", "arquivo-pdf",
  "arquivo-planilha", "aviso-atencao", "aviso-busca", "aviso-cadeado", "aviso-certo", "aviso-errado", "aviso-escudo",
  "aviso-relogio", "aviso-sino", "colorir-minhas-criacoes", "colorir-nenhum-desenho", "colorir-transformar-foto",
  "estudo-apostolos", "estudo-criacao", "estudo-mandamentos", "estudo-milagres", "estudo-parabolas",
  "ferramenta-afastar", "ferramenta-ajustar", "ferramenta-aproximar", "ferramenta-balde", "ferramenta-borracha",
  "ferramenta-desfazer", "ferramenta-pincel", "ferramenta-refazer", "filtro-contos", "filtro-personagens",
  "jogo-caca-palavras", "jogo-memoria", "jogo-quebra-cabeca", "jogo-quiz", "login-email", "login-esconder-senha",
  "login-ver-senha", "menu-biblia", "menu-cursos", "menu-guia-pais", "menu-inicio", "menu-mais", "oracao-amigos", "oracao-escola",
  "oracao-espirito-santo", "oracao-essencial", "oracao-eucaristica", "oracao-familia", "oracao-favoritos",
  "oracao-gratidao", "oracao-manha", "oracao-maria", "oracao-misericordia", "oracao-noite", "oracao-penitencia",
  "oracao-protecao", "oracao-refeicao", "oracao-sacramentos", "oracao-santos", "oracao-saude", "oracao-vocacao",
  "perfil-anotacoes", "perfil-atividades", "perfil-certificado", "perfil-figurinhas", "perfil-medalha",
  "perfil-media", "perfil-premium", "perfil-sequencia", "perfil-trofeu", "som-aleatorio", "som-anterior",
  "som-desligado", "som-ligado", "som-pausar", "som-proxima", "som-repetir", "som-repetir-uma", "som-tocar",
  "tempo-advento", "tempo-anunciacao", "tempo-aparecida", "tempo-apresentacao", "tempo-arcanjos", "tempo-ascensao",
  "tempo-batismo", "tempo-ceia", "tempo-cinzas", "tempo-comum", "tempo-corpus-christi", "tempo-cristo-rei",
  "tempo-epifania", "tempo-finados", "tempo-guadalupe", "tempo-natal", "tempo-nossa-senhora", "tempo-paixao",
  "tempo-pascoa", "tempo-pentecostes", "tempo-quaresma", "tempo-ramos", "tempo-ressurreicao",
  "tempo-sagrado-coracao", "tempo-sao-francisco", "tempo-sao-jose", "tempo-sao-pedro", "tempo-semana-santa",
  "tempo-sepulcro", "tempo-todos-santos", "tempo-transfiguracao", "tempo-trindade",
  "topo-entrar", "topo-menu", "topo-painel", "topo-sair",
] as const;

export type Icon3DName = (typeof ICON_NAMES)[number];

const GLASS = import.meta.glob<string>("/src/assets/icons-3d/*.webp", { eager: true, import: "default" });

export const icon3DSrc = (name: Icon3DName): string | undefined => GLASS[`/src/assets/icons-3d/${name}.webp`];
