// Conteúdo especial de cada tempo litúrgico (Advento, Natal, Quaresma, Semana Santa).
export const VELAS_ADVENTO = [
  { semana: 1, nome: "Vela da Esperança", cor: "roxo" as const,
    oracao: "Senhor Jesus, acendemos esta primeira vela esperando a tua chegada. Enche nossa família de esperança e prepara nosso coração para o Natal. Amém." },
  { semana: 2, nome: "Vela da Paz", cor: "roxo" as const,
    oracao: "Senhor Jesus, Príncipe da Paz, acendemos esta segunda vela. Ajuda-nos a perdoar e a viver em paz em casa, na escola e com todos. Amém." },
  { semana: 3, nome: "Vela da Alegria", cor: "rosa" as const,
    oracao: "Senhor Jesus, acendemos esta vela rosa porque o Natal está perto! Dá-nos a alegria de quem sabe que é muito amado por Deus. Amém." },
  { semana: 4, nome: "Vela do Amor", cor: "roxo" as const,
    oracao: "Senhor Jesus, acendemos a quarta vela. Como Maria e José, queremos te receber com muito amor. Vem, Senhor Jesus! Amém." },
];

export const PECAS_PRESEPIO = [
  { id: "estabulo", nome: "Estábulo", texto: "Não havia lugar na hospedaria, e Jesus nasceu num lugar simples (Lc 2,7)." },
  { id: "estrela", nome: "Estrela de Belém", texto: "A estrela guiou os Magos até o Menino (Mt 2,9)." },
  { id: "jose", nome: "São José", texto: "José cuidou de Maria e do Menino com todo o carinho." },
  { id: "maria", nome: "Maria", texto: "Maria guardava todas essas coisas no seu coração (Lc 2,19)." },
  { id: "manjedoura", nome: "Menino Jesus", texto: "Hoje nasceu para vós um Salvador, que é o Cristo Senhor! (Lc 2,11)." },
  { id: "anjo", nome: "Anjo", texto: "Glória a Deus no mais alto dos céus, e paz na terra aos homens (Lc 2,14)." },
  { id: "pastor", nome: "Pastorzinho", texto: "Os pastores foram depressa e encontraram o Menino (Lc 2,16)." },
  { id: "reis-magos", nome: "Reis Magos", texto: "Ofereceram ouro, incenso e mirra ao Rei que nasceu (Mt 2,11)." },
] as const;

export const BOAS_ACOES_QUARESMA = [
  "Rezar um Pai-Nosso pela família", "Ajudar a arrumar a mesa", "Ficar um dia sem doces", "Dar um abraço em quem está triste",
  "Pedir desculpas a alguém", "Guardar um brinquedo que eu não guardaria", "Rezar por um amigo doente", "Ficar sem tela por uma hora",
  "Dizer obrigado a todos hoje", "Ler um trecho do Evangelho com os pais", "Separar uma roupa para doar", "Não reclamar de nada hoje",
  "Ajudar um irmão ou colega", "Rezar uma dezena do terço", "Elogiar alguém de coração", "Comer tudo sem reclamar",
  "Arrumar minha cama sozinho", "Fazer um desenho para os avós", "Rezar pelas crianças que passam fome", "Perdoar quem me chateou",
  "Visitar ou ligar para alguém sozinho", "Guardar uma moeda para a caridade", "Obedecer na primeira vez", "Rezar o Anjo da Guarda",
  "Ouvir com atenção quem fala comigo", "Ajudar na louça", "Fazer silêncio por 5 minutos com Jesus", "Escrever um bilhete carinhoso",
  "Dividir um lanche", "Rezar pelos sacerdotes", "Cuidar de uma planta ou de um bichinho", "Não brigar com os irmãos",
  "Agradecer a Deus por 3 coisas", "Participar da Missa com atenção", "Doar um brinquedo", "Rezar a Ave-Maria devagar",
  "Ajudar alguém sem que peçam", "Fazer o Sinal da Cruz ao acordar e dormir", "Contar a alguém como Jesus nos ama", "Preparar o coração para a Páscoa",
];

export const VIA_SACRA = [
  ["Jesus é condenado à morte", "Jesus não tinha feito nada de errado, mas aceitou tudo por amor a nós."],
  ["Jesus carrega a cruz", "Jesus abraça a cruz. Quando algo é difícil, posso oferecer a Ele."],
  ["Jesus cai pela primeira vez", "Jesus caiu, mas se levantou. Quando eu erro, Ele me ajuda a recomeçar."],
  ["Jesus encontra sua Mãe", "Maria acompanha Jesus de perto. Ela também está sempre comigo."],
  ["Simão ajuda Jesus", "Simão ajudou a carregar a cruz. Eu também posso ajudar quem está cansado."],
  ["Verônica enxuga o rosto de Jesus", "Verônica foi corajosa e carinhosa. Um gesto pequeno de amor vale muito."],
  ["Jesus cai pela segunda vez", "Jesus está fraco, mas continua. Ele nunca desiste de mim."],
  ["Jesus consola as mulheres", "Mesmo sofrendo, Jesus pensa nos outros. Quero pensar mais nos outros também."],
  ["Jesus cai pela terceira vez", "Jesus cai de novo e se levanta de novo. O amor dele é mais forte que tudo."],
  ["Jesus é despojado de suas vestes", "Tiraram tudo de Jesus. Ele nos ensina que o amor vale mais que as coisas."],
  ["Jesus é pregado na cruz", "Jesus abre os braços na cruz para abraçar o mundo inteiro."],
  ["Jesus morre na cruz", "Jesus dá a vida por nós. Vamos ficar um momento em silêncio e dizer: obrigado, Jesus."],
  ["Jesus é descido da cruz", "Maria recebe Jesus nos braços. Ela nos ensina a confiar mesmo na tristeza."],
  ["Jesus é sepultado", "Parece o fim, mas não é! No terceiro dia, Jesus vai ressuscitar."],
] as const;

export const ORACAO_VIA_SACRA = "Nós vos adoramos, Senhor Jesus Cristo, e vos bendizemos. Porque pela vossa santa cruz remistes o mundo.";
