export type Stats = {
  games: number; music: number; coloring: number; devotionals: number; chapters: number;
  streak: number; level: number; rosaries: number; comunhaoSteps: number; crismaSteps: number;
  adventCandles: number; stickers: number;
};
export type Figurinha = {
  id: string; nome: string; festa: string; historia: string; dica: string; sheet: number; cell: number;
  rule: (s: Stats) => boolean;
};

export const COMUNHAO_TOTAL = 6;
export const CRISMA_TOTAL = 6;

export const FIGURINHAS: Figurinha[] = [
  { id: "nossa-senhora", nome: "Nossa Senhora", festa: "1º de janeiro", sheet: 1, cell: 0, dica: "Abra o álbum pela primeira vez", rule: () => true,
    historia: "Maria disse \"sim\" a Deus e se tornou a Mãe de Jesus. Ela é também nossa Mãe e sempre nos leva para perto do seu Filho." },
  { id: "sao-jose", nome: "São José", festa: "19 de março", sheet: 1, cell: 1, dica: "Termine 1 jogo", rule: (s) => s.games >= 1,
    historia: "José era carpinteiro e cuidou de Jesus e Maria com muito amor. Ele protege as famílias e os trabalhadores." },
  { id: "sao-miguel", nome: "São Miguel Arcanjo", festa: "29 de setembro", sheet: 1, cell: 2, dica: "Termine 5 jogos", rule: (s) => s.games >= 5,
    historia: "Miguel é o chefe dos anjos. Seu nome quer dizer \"Quem é como Deus?\". Ele nos defende contra o mal." },
  { id: "sao-francisco", nome: "São Francisco de Assis", festa: "4 de outubro", sheet: 1, cell: 3, dica: "Pinte 1 desenho", rule: (s) => s.coloring >= 1,
    historia: "Francisco deixou suas riquezas para viver pobre como Jesus. Ele amava toda a criação e chamava os animais de irmãos." },
  { id: "santa-clara", nome: "Santa Clara", festa: "11 de agosto", sheet: 1, cell: 4, dica: "Pinte 5 desenhos", rule: (s) => s.coloring >= 5,
    historia: "Clara seguiu São Francisco e viveu rezando. Com Jesus Eucarístico nas mãos, protegeu sua cidade do perigo." },
  { id: "santa-teresinha", nome: "Santa Teresinha", festa: "1º de outubro", sheet: 1, cell: 5, dica: "Leia 1 devocional", rule: (s) => s.devotionals >= 1,
    historia: "Teresinha ensinou o \"pequeno caminho\": fazer as pequenas coisas de cada dia com muito amor a Jesus." },
  { id: "sao-pedro", nome: "São Pedro", festa: "29 de junho", sheet: 2, cell: 0, dica: "Leia 5 devocionais", rule: (s) => s.devotionals >= 5,
    historia: "Pedro era pescador e Jesus o escolheu para ser a pedra da sua Igreja. Ele foi o primeiro Papa." },
  { id: "sao-paulo", nome: "São Paulo", festa: "29 de junho", sheet: 2, cell: 1, dica: "Leia 5 capítulos da Bíblia", rule: (s) => s.chapters >= 5,
    historia: "Paulo encontrou Jesus no caminho de Damasco e mudou de vida. Viajou muito anunciando o Evangelho e escreveu cartas que estão na Bíblia." },
  { id: "sao-jeronimo", nome: "São Jerônimo", festa: "30 de setembro", sheet: 2, cell: 2, dica: "Leia 20 capítulos da Bíblia", rule: (s) => s.chapters >= 20,
    historia: "Jerônimo traduziu a Bíblia para o latim, para que mais pessoas pudessem ler a Palavra de Deus." },
  { id: "santo-agostinho", nome: "Santo Agostinho", festa: "28 de agosto", sheet: 2, cell: 3, dica: "Leia 50 capítulos da Bíblia", rule: (s) => s.chapters >= 50,
    historia: "Agostinho procurou a verdade por muitos anos e a encontrou em Deus, graças às orações de sua mãe, Santa Mônica." },
  { id: "sao-domingos", nome: "São Domingos", festa: "8 de agosto", sheet: 2, cell: 4, dica: "Reze 1 terço", rule: (s) => s.rosaries >= 1,
    historia: "Domingos pregava o Evangelho com alegria e ajudou a espalhar a oração do Rosário pelo mundo." },
  { id: "nossa-senhora-fatima", nome: "Nossa Senhora de Fátima", festa: "13 de maio", sheet: 2, cell: 5, dica: "Reze 3 terços", rule: (s) => s.rosaries >= 3,
    historia: "Em Fátima, Nossa Senhora apareceu a três crianças pastoras e pediu que rezassem o terço todos os dias pela paz." },
  { id: "joao-paulo-ii", nome: "São João Paulo II", festa: "22 de outubro", sheet: 3, cell: 0, dica: "Reze 10 terços", rule: (s) => s.rosaries >= 10,
    historia: "João Paulo II foi Papa e amava muito os jovens e as crianças. Dizia: \"Não tenham medo! Abram as portas a Cristo!\"" },
  { id: "santa-cecilia", nome: "Santa Cecília", festa: "22 de novembro", sheet: 3, cell: 1, dica: "Ouça 1 música", rule: (s) => s.music >= 1,
    historia: "Cecília cantava a Deus no seu coração. Ela é a padroeira dos músicos e de quem louva a Deus cantando." },
  { id: "santa-rita", nome: "Santa Rita de Cássia", festa: "22 de maio", sheet: 3, cell: 2, dica: "Ouça 10 músicas", rule: (s) => s.music >= 10,
    historia: "Rita perdoou quem lhe fez mal e rezou com muita confiança. É chamada de santa das causas impossíveis." },
  { id: "carlo-acutis", nome: "São Carlo Acutis", festa: "12 de outubro", sheet: 3, cell: 3, dica: "Use o app 3 dias seguidos", rule: (s) => s.streak >= 3,
    historia: "Carlo gostava de computador e usou a internet para mostrar os milagres da Eucaristia. Dizia que a Eucaristia é a sua estrada para o Céu." },
  { id: "domingos-savio", nome: "São Domingos Sávio", festa: "6 de maio", sheet: 3, cell: 4, dica: "Use o app 7 dias seguidos", rule: (s) => s.streak >= 7,
    historia: "Domingos era aluno de Dom Bosco. Decidiu \"antes morrer do que pecar\" e se tornou santo ainda adolescente." },
  { id: "madre-teresa", nome: "Santa Teresa de Calcutá", festa: "5 de setembro", sheet: 3, cell: 5, dica: "Use o app 30 dias seguidos", rule: (s) => s.streak >= 30,
    historia: "Madre Teresa cuidou dos mais pobres entre os pobres, vendo Jesus em cada pessoa que sofria." },
  { id: "santo-antonio", nome: "Santo Antônio", festa: "13 de junho", sheet: 4, cell: 0, dica: "Chegue ao nível 3", rule: (s) => s.level >= 3,
    historia: "Antônio pregava tão bem que até os peixes vieram ouvir. Ele ajuda a encontrar coisas perdidas e cuida dos pobres." },
  { id: "sao-bento", nome: "São Bento", festa: "11 de julho", sheet: 4, cell: 1, dica: "Chegue ao nível 5", rule: (s) => s.level >= 5,
    historia: "Bento ensinou os monges a viver com o lema \"Reza e trabalha\". Sua medalha nos lembra a proteção de Deus." },
  { id: "tomas-aquino", nome: "São Tomás de Aquino", festa: "28 de janeiro", sheet: 4, cell: 2, dica: "Chegue ao nível 10", rule: (s) => s.level >= 10,
    historia: "Tomás estudou muito e escreveu livros sobre Deus, mas dizia que aprendia mais rezando diante da cruz." },
  { id: "santa-bernadete", nome: "Santa Bernadete", festa: "16 de abril", sheet: 4, cell: 3, dica: "Termine 10 jogos", rule: (s) => s.games >= 10,
    historia: "Bernadete era uma menina simples e pobre. Em Lourdes, Nossa Senhora apareceu a ela e se apresentou como a Imaculada Conceição." },
  { id: "sao-jorge", nome: "São Jorge", festa: "23 de abril", sheet: 4, cell: 4, dica: "Termine 20 jogos", rule: (s) => s.games >= 20,
    historia: "Jorge era um soldado corajoso que não abandonou a fé em Jesus. Ele nos ensina a vencer o mal com coragem." },
  { id: "joao-batista", nome: "São João Batista", festa: "24 de junho", sheet: 4, cell: 5, dica: "Conclua 1 etapa da Primeira Comunhão ou Crisma", rule: (s) => s.comunhaoSteps + s.crismaSteps >= 1,
    historia: "João preparou o caminho para Jesus e o batizou no rio Jordão. Ele apontou Jesus e disse: \"Eis o Cordeiro de Deus!\"" },
  { id: "sao-tarcisio", nome: "São Tarcísio", festa: "15 de agosto", sheet: 5, cell: 0, dica: "Conclua a trilha da Primeira Comunhão", rule: (s) => s.comunhaoSteps >= COMUNHAO_TOTAL,
    historia: "Tarcísio era um menino que levava a Eucaristia aos cristãos presos. Ele deu a vida para proteger Jesus. É padroeiro dos coroinhas." },
  { id: "joana-darc", nome: "Santa Joana d'Arc", festa: "30 de maio", sheet: 5, cell: 1, dica: "Conclua a trilha da Crisma", rule: (s) => s.crismaSteps >= CRISMA_TOTAL,
    historia: "Joana ouviu o chamado de Deus ainda jovem e, cheia de coragem e fé, defendeu seu povo." },
  { id: "sao-nicolau", nome: "São Nicolau", festa: "6 de dezembro", sheet: 5, cell: 2, dica: "Acenda 1 vela da Coroa do Advento", rule: (s) => s.adventCandles >= 1,
    historia: "Nicolau era bispo e dava presentes escondido para ajudar os pobres. Sua bondade inspirou a tradição dos presentes de Natal." },
  { id: "santa-luzia", nome: "Santa Luzia", festa: "13 de dezembro", sheet: 5, cell: 3, dica: "Acenda as 4 velas da Coroa do Advento", rule: (s) => s.adventCandles >= 4,
    historia: "Luzia quer dizer \"luz\". Ela entregou tudo a Jesus e é padroeira de quem tem problemas nos olhos." },
  { id: "irma-dulce", nome: "Santa Dulce dos Pobres", festa: "13 de agosto", sheet: 5, cell: 4, dica: "Leia 15 devocionais", rule: (s) => s.devotionals >= 15,
    historia: "Irmã Dulce, da Bahia, cuidou de milhares de doentes e pobres. É a primeira santa nascida no Brasil." },
  { id: "aparecida", nome: "Nossa Senhora Aparecida", festa: "12 de outubro", sheet: 5, cell: 5, dica: "Junte 25 figurinhas", rule: (s) => s.stickers >= 25,
    historia: "Três pescadores encontraram a imagem de Nossa Senhora no rio Paraíba e logo pescaram muitos peixes. Ela é a Padroeira do Brasil." },
];

/** Figurinhas que o usuário já merece mas ainda não tem. "Aparecida" conta as que ele terá após as novas. */
export function novasFigurinhas(stats: Stats, owned: Set<string>): string[] {
  const novas = FIGURINHAS.filter((f) => f.id !== "aparecida" && !owned.has(f.id) && f.rule(stats)).map((f) => f.id);
  const total = owned.size + novas.length;
  const ap = FIGURINHAS.find((f) => f.id === "aparecida")!;
  if (!owned.has(ap.id) && ap.rule({ ...stats, stickers: total })) novas.push(ap.id);
  return novas;
}
