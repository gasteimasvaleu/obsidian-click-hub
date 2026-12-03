export type Pergunta = { pergunta: string; opcoes: [string, string, string, string]; correta: number };
export type Etapa = { titulo: string; texto: string; dicaPais: string; oracao: string; quiz: Pergunta[] };
export type Trilha = "comunhao" | "crisma";

export const TRILHAS: Record<Trilha, { nome: string; descricao: string; etapas: Etapa[] }> = {
  comunhao: {
    nome: "Primeira Comunhão",
    descricao: "Prepare o coração para receber Jesus na Eucaristia.",
    etapas: [
      {
        titulo: "Quem é Jesus",
        texto: "Jesus é o Filho de Deus que se fez homem. Ele nasceu da Virgem Maria em Belém, cresceu em Nazaré com Maria e José, ensinou o amor de Deus, curou os doentes e perdoou os pecadores. Jesus morreu na cruz para nos salvar e ressuscitou no terceiro dia. Ele está vivo e quer ser nosso melhor amigo.",
        dicaPais: "Pergunte ao seu filho o que ele mais gosta em Jesus e conte uma passagem do Evangelho de que você gosta.",
        oracao: "Jesus, eu creio que és o Filho de Deus. Quero te conhecer e te amar cada dia mais. Amém.",
        quiz: [
          { pergunta: "Quem é Jesus?", opcoes: ["Um profeta qualquer", "O Filho de Deus que se fez homem", "Um anjo", "Um rei do Egito"], correta: 1 },
          { pergunta: "Quem é a mãe de Jesus?", opcoes: ["Isabel", "Marta", "Maria", "Ana"], correta: 2 },
          { pergunta: "Onde Jesus nasceu?", opcoes: ["Belém", "Roma", "Nazaré", "Jerusalém"], correta: 0 },
          { pergunta: "O que aconteceu no terceiro dia depois da morte de Jesus?", opcoes: ["Ele foi para o Egito", "Nada aconteceu", "Ele ressuscitou", "Ele virou anjo"], correta: 2 },
          { pergunta: "Por que Jesus morreu na cruz?", opcoes: ["Porque perdeu uma batalha", "Para nos salvar por amor", "Por acaso", "Porque estava doente"], correta: 1 },
        ],
      },
      {
        titulo: "Os Sacramentos",
        texto: "Os sacramentos são sinais visíveis que Jesus deixou para nos dar a graça de Deus. São sete: Batismo, Crisma, Eucaristia, Confissão, Unção dos Enfermos, Ordem e Matrimônio. No Batismo nos tornamos filhos de Deus. Agora você está se preparando para a Eucaristia, que é o próprio Jesus.",
        dicaPais: "Mostre fotos do Batismo do seu filho e conte como foi esse dia.",
        oracao: "Obrigado, Senhor, pelo meu Batismo, que me fez teu filho. Amém.",
        quiz: [
          { pergunta: "Quantos sacramentos existem?", opcoes: ["Três", "Dez", "Cinco", "Sete"], correta: 3 },
          { pergunta: "Qual sacramento nos torna filhos de Deus?", opcoes: ["Batismo", "Matrimônio", "Ordem", "Unção dos Enfermos"], correta: 0 },
          { pergunta: "Quem deixou os sacramentos para nós?", opcoes: ["Os reis", "Jesus", "Os cientistas", "Os romanos"], correta: 1 },
          { pergunta: "O que é a Eucaristia?", opcoes: ["Um pão comum", "Uma lembrança apenas", "O próprio Jesus", "Um doce de festa"], correta: 2 },
          { pergunta: "Qual destes é um sacramento?", opcoes: ["Aniversário", "Formatura", "Confissão", "Natal"], correta: 2 },
        ],
      },
      {
        titulo: "A Santa Missa",
        texto: "A Missa é o encontro mais importante da semana. Nela escutamos a Palavra de Deus nas leituras e no Evangelho, e depois, na Consagração, o pão e o vinho se tornam o Corpo e o Sangue de Jesus pelas palavras do sacerdote. Na Missa, Jesus renova o seu sacrifício de amor. Os católicos participam da Missa todos os domingos.",
        dicaPais: "Na próxima Missa, sentem perto do altar e expliquem baixinho cada parte para a criança.",
        oracao: "Jesus, quero participar da Missa com atenção e amor. Fala comigo pela tua Palavra. Amém.",
        quiz: [
          { pergunta: "Em que dia os católicos vão à Missa toda semana?", opcoes: ["Domingo", "Quarta-feira", "Só no Natal", "Sexta-feira"], correta: 0 },
          { pergunta: "O que acontece na Consagração?", opcoes: ["Cantamos parabéns", "O pão e o vinho se tornam o Corpo e o Sangue de Jesus", "O padre faz um sorteio", "Termina a Missa"], correta: 1 },
          { pergunta: "Quem diz as palavras da Consagração?", opcoes: ["O coral", "O sacristão", "Qualquer pessoa", "O sacerdote"], correta: 3 },
          { pergunta: "Na Missa, onde escutamos a Palavra de Deus?", opcoes: ["Nos avisos", "Nas leituras e no Evangelho", "No canto final", "Na coleta"], correta: 1 },
          { pergunta: "A Missa é...", opcoes: ["Um encontro com Jesus", "Uma aula de história", "Um passeio", "Uma reunião qualquer"], correta: 0 },
        ],
      },
      {
        titulo: "Os Mandamentos",
        texto: "Deus nos deu os Dez Mandamentos para nos ensinar a amar. Jesus resumiu todos em dois: amar a Deus sobre todas as coisas e amar o próximo como a nós mesmos. Obedecer aos pais, dizer a verdade, respeitar as coisas dos outros e guardar o domingo são jeitos de viver esse amor.",
        dicaPais: "Escolham juntos um mandamento para viver melhor nesta semana em casa.",
        oracao: "Senhor, ensina-me a te amar acima de tudo e a amar o meu próximo como a mim mesmo. Amém.",
        quiz: [
          { pergunta: "Quantos são os Mandamentos de Deus?", opcoes: ["Sete", "Dez", "Doze", "Três"], correta: 1 },
          { pergunta: "Jesus resumiu os mandamentos em amar...", opcoes: ["Só os amigos", "A Deus e ao próximo", "Os animais", "Só a si mesmo"], correta: 1 },
          { pergunta: "Qual atitude vive o 4º mandamento?", opcoes: ["Mentir para os pais", "Honrar pai e mãe", "Brigar com os irmãos", "Desobedecer"], correta: 1 },
          { pergunta: "Pegar algo de alguém sem pedir é...", opcoes: ["Certo", "Engraçado", "Contra o mandamento de não roubar", "Uma brincadeira"], correta: 2 },
          { pergunta: "Para que Deus nos deu os mandamentos?", opcoes: ["Para nos castigar", "Para nos ensinar a amar", "Para nos deixar tristes", "Sem motivo"], correta: 1 },
        ],
      },
      {
        titulo: "A Confissão",
        texto: "Antes da Primeira Comunhão fazemos a primeira Confissão. Nela contamos nossos pecados ao sacerdote, que está no lugar de Jesus, e recebemos o perdão de Deus. Para se confessar bem: fazer o exame de consciência, ter arrependimento, contar os pecados, ouvir o conselho, cumprir a penitência e rezar o Ato de Contrição. O padre nunca conta a ninguém o que ouviu.",
        dicaPais: "Façam juntos um exame de consciência simples: como tratei Deus, minha família e meus amigos?",
        oracao: "Meu Deus, eu me arrependo de todo o coração de vos ter ofendido, porque sois tão bom. Com a vossa graça, não quero mais pecar. Amém.",
        quiz: [
          { pergunta: "Na Confissão, recebemos...", opcoes: ["Um prêmio", "O perdão de Deus", "Uma nota", "Um castigo"], correta: 1 },
          { pergunta: "O que fazemos antes de nos confessar?", opcoes: ["O exame de consciência", "Uma festa", "Um lanche", "Nada"], correta: 0 },
          { pergunta: "O padre pode contar a alguém os pecados que ouviu?", opcoes: ["Sim, aos pais", "Sim, aos amigos", "Nunca", "Só no domingo"], correta: 2 },
          { pergunta: "Que oração mostra nosso arrependimento?", opcoes: ["Ato de Contrição", "Parabéns", "Hino nacional", "Glória"], correta: 0 },
          { pergunta: "Depois da Confissão, cumprimos...", opcoes: ["Uma corrida", "A penitência", "Uma prova", "Um desafio de jogo"], correta: 1 },
        ],
      },
      {
        titulo: "O Grande Dia",
        texto: "Na Primeira Comunhão você recebe Jesus pela primeira vez na Eucaristia! Para comungar é preciso estar em graça de Deus e fazer uma hora de jejum antes. Na fila, vá com respeito. O ministro diz \"O Corpo de Cristo\" e você responde \"Amém\". Depois, volte ao banco e converse com Jesus no seu coração, agradecendo esse presente tão grande.",
        dicaPais: "Preparem juntos o que a criança vai dizer a Jesus depois de comungar. Pode ser uma oração escrita por ela.",
        oracao: "Jesus, vem morar no meu coração. Eu te amo e quero ser sempre teu amigo. Amém.",
        quiz: [
          { pergunta: "O que recebemos na Comunhão?", opcoes: ["Um pão abençoado comum", "O próprio Jesus", "Uma lembrança", "Um biscoito"], correta: 1 },
          { pergunta: "Quanto tempo de jejum antes de comungar?", opcoes: ["Um dia", "Nenhum", "Uma hora", "Uma semana"], correta: 2 },
          { pergunta: "Quando o ministro diz \"O Corpo de Cristo\", respondemos...", opcoes: ["Obrigado", "Amém", "Tchau", "Bom dia"], correta: 1 },
          { pergunta: "O que fazemos depois de comungar?", opcoes: ["Saímos correndo", "Conversamos com Jesus no coração", "Usamos o celular", "Conversamos com os amigos"], correta: 1 },
          { pergunta: "Para comungar é preciso estar...", opcoes: ["Em graça de Deus", "Com roupa nova", "Com fome", "Sozinho"], correta: 0 },
        ],
      },
    ],
  },
  crisma: {
    nome: "Crisma",
    descricao: "Prepare-se para receber o Espírito Santo e ser testemunha de Jesus.",
    etapas: [
      {
        titulo: "O Espírito Santo",
        texto: "O Espírito Santo é a terceira Pessoa da Santíssima Trindade: Pai, Filho e Espírito Santo, um só Deus. Jesus prometeu enviá-lo, e no dia de Pentecostes ele desceu sobre Maria e os Apóstolos como línguas de fogo. A partir daí, os Apóstolos perderam o medo e anunciaram Jesus a todos.",
        dicaPais: "Leiam juntos Atos dos Apóstolos 2,1-13 e conversem sobre o que mudou nos Apóstolos.",
        oracao: "Vinde, Espírito Santo, enchei os corações dos vossos fiéis e acendei neles o fogo do vosso amor. Amém.",
        quiz: [
          { pergunta: "O Espírito Santo é...", opcoes: ["Um anjo", "A terceira Pessoa da Santíssima Trindade", "Um santo", "Um símbolo apenas"], correta: 1 },
          { pergunta: "Em que dia o Espírito Santo desceu sobre os Apóstolos?", opcoes: ["Natal", "Páscoa", "Pentecostes", "Cinzas"], correta: 2 },
          { pergunta: "Como o Espírito Santo apareceu em Pentecostes?", opcoes: ["Como línguas de fogo", "Como uma estrela", "Como um leão", "Como chuva"], correta: 0 },
          { pergunta: "Quem estava com os Apóstolos em Pentecostes?", opcoes: ["Herodes", "Maria", "Pilatos", "Os Magos"], correta: 1 },
          { pergunta: "O que mudou nos Apóstolos?", opcoes: ["Ficaram com mais medo", "Foram embora", "Perderam o medo e anunciaram Jesus", "Esqueceram Jesus"], correta: 2 },
        ],
      },
      {
        titulo: "Os Dons do Espírito",
        texto: "O Espírito Santo nos dá sete dons: Sabedoria, Entendimento, Conselho, Fortaleza, Ciência, Piedade e Temor de Deus. Eles nos ajudam a fazer escolhas boas, ter coragem para fazer o bem e amar a Deus como Pai. Os frutos do Espírito aparecem na nossa vida: amor, alegria, paz, paciência, bondade...",
        dicaPais: "Conversem sobre um momento em que vocês precisaram de coragem (Fortaleza) para fazer o certo.",
        oracao: "Espírito Santo, dá-me os teus dons para que eu viva como verdadeiro filho de Deus. Amém.",
        quiz: [
          { pergunta: "Quantos são os dons do Espírito Santo?", opcoes: ["Três", "Sete", "Doze", "Dez"], correta: 1 },
          { pergunta: "Qual destes é um dom do Espírito Santo?", opcoes: ["Riqueza", "Fama", "Fortaleza", "Beleza"], correta: 2 },
          { pergunta: "O dom da Fortaleza nos dá...", opcoes: ["Coragem para fazer o bem", "Força nos músculos", "Dinheiro", "Sorte"], correta: 0 },
          { pergunta: "Qual destes é um fruto do Espírito?", opcoes: ["Inveja", "Alegria", "Preguiça", "Raiva"], correta: 1 },
          { pergunta: "O dom da Piedade nos ajuda a...", opcoes: ["Amar a Deus como Pai", "Ganhar jogos", "Ficar famosos", "Ter mais coisas"], correta: 0 },
        ],
      },
      {
        titulo: "O Sacramento da Crisma",
        texto: "A Crisma, ou Confirmação, completa a graça do Batismo. O bispo impõe as mãos e unge a testa com o óleo do Santo Crisma, dizendo: \"Recebe, por este sinal, o Espírito Santo, Dom de Deus\". O crismando responde \"Amém\". A Crisma nos torna mais unidos a Cristo e à Igreja e nos dá força para ser testemunhas da fé.",
        dicaPais: "Pergunte quem será o padrinho ou madrinha e por que essa pessoa é um bom exemplo de fé.",
        oracao: "Senhor, confirma em mim a fé do meu Batismo e faz de mim tua testemunha. Amém.",
        quiz: [
          { pergunta: "A Crisma completa a graça de qual sacramento?", opcoes: ["Matrimônio", "Batismo", "Ordem", "Unção"], correta: 1 },
          { pergunta: "Quem normalmente celebra a Crisma?", opcoes: ["O bispo", "O catequista", "O sacristão", "Os pais"], correta: 0 },
          { pergunta: "Com o que a testa é ungida?", opcoes: ["Água", "Óleo do Santo Crisma", "Perfume", "Vinho"], correta: 1 },
          { pergunta: "A Crisma nos dá força para...", opcoes: ["Ser testemunhas da fé", "Vencer competições", "Não estudar", "Ficar ricos"], correta: 0 },
          { pergunta: "Outro nome da Crisma é...", opcoes: ["Comunhão", "Confirmação", "Consagração", "Celebração"], correta: 1 },
        ],
      },
      {
        titulo: "Viver como Igreja",
        texto: "A Igreja é a família de Deus, fundada por Jesus sobre os Apóstolos, com Pedro como primeiro Papa. Ela é Una, Santa, Católica e Apostólica. Somos membros vivos desse corpo: participamos da Missa, rezamos juntos, servimos na comunidade e ajudamos os mais pobres.",
        dicaPais: "Descubram juntos uma pastoral ou serviço da paróquia onde a família possa ajudar.",
        oracao: "Senhor, obrigado pela tua Igreja. Que eu seja um membro vivo e alegre da tua família. Amém.",
        quiz: [
          { pergunta: "Quem fundou a Igreja?", opcoes: ["Um rei", "Jesus", "Os romanos", "Um imperador"], correta: 1 },
          { pergunta: "Quem foi o primeiro Papa?", opcoes: ["São Paulo", "São José", "São Pedro", "São João"], correta: 2 },
          { pergunta: "A Igreja é Una, Santa, Católica e...", opcoes: ["Apostólica", "Antiga", "Alegre", "Americana"], correta: 0 },
          { pergunta: "Como podemos viver como Igreja?", opcoes: ["Só no Natal", "Servindo a comunidade e rezando juntos", "Ficando sozinhos", "Sem ir à Missa"], correta: 1 },
          { pergunta: "A Igreja é a ... de Deus.", opcoes: ["Empresa", "Família", "Escola", "Loja"], correta: 1 },
        ],
      },
      {
        titulo: "Ser testemunha",
        texto: "Depois de Pentecostes, os Apóstolos foram por todo o mundo anunciar Jesus. Hoje somos nós que levamos Jesus aos outros: com palavras, mas principalmente com o exemplo. Ser testemunha é ser honesto, ajudar quem precisa, defender quem sofre e não ter vergonha da fé.",
        dicaPais: "Lembre seu filho de uma pessoa que é testemunha de Jesus pelo jeito de viver.",
        oracao: "Jesus, dá-me coragem para falar de ti e viver como teu discípulo em todo lugar. Amém.",
        quiz: [
          { pergunta: "Ser testemunha de Jesus é principalmente...", opcoes: ["Dar exemplo com a vida", "Ficar calado sempre", "Esconder a fé", "Discutir com todos"], correta: 0 },
          { pergunta: "Jesus disse aos Apóstolos: \"Ide e anunciai...\"", opcoes: ["Só aos amigos", "A todos os povos", "Só em casa", "A ninguém"], correta: 1 },
          { pergunta: "Qual atitude é de uma testemunha de Jesus?", opcoes: ["Mentir", "Zombar dos outros", "Ajudar quem precisa", "Excluir colegas"], correta: 2 },
          { pergunta: "Devemos ter vergonha da nossa fé?", opcoes: ["Sim", "Às vezes", "Não", "Só na escola"], correta: 2 },
          { pergunta: "Quem nos dá coragem para testemunhar?", opcoes: ["O Espírito Santo", "A sorte", "O dinheiro", "A fama"], correta: 0 },
        ],
      },
      {
        titulo: "O Dia da Crisma",
        texto: "No dia da Crisma, renovamos as promessas do Batismo: renunciamos ao mal e professamos a fé. O padrinho coloca a mão no ombro do crismando, o bispo faz a unção e diz: \"Recebe, por este sinal, o Espírito Santo, Dom de Deus\". Respondemos \"Amém\" e o bispo diz \"A paz esteja contigo\". A partir daí, começamos uma vida nova, cheios do Espírito Santo.",
        dicaPais: "Ajudem a escrever uma carta ao Espírito Santo pedindo um dom especial para a vida.",
        oracao: "Espírito Santo, eu me entrego a ti. Guia meus passos e faz de mim uma luz para o mundo. Amém.",
        quiz: [
          { pergunta: "Na Crisma renovamos as promessas do...", opcoes: ["Batismo", "Casamento", "Aniversário", "Natal"], correta: 0 },
          { pergunta: "Onde o padrinho coloca a mão?", opcoes: ["Na cabeça", "No ombro do crismando", "No altar", "No livro"], correta: 1 },
          { pergunta: "Depois da unção, o crismando responde...", opcoes: ["Obrigado", "Amém", "Tchau", "Aleluia"], correta: 1 },
          { pergunta: "O que o bispo diz depois do Amém?", opcoes: ["A paz esteja contigo", "Parabéns", "Até logo", "Pode ir"], correta: 0 },
          { pergunta: "Na Crisma renunciamos a quê?", opcoes: ["Aos estudos", "Ao mal", "Aos amigos", "À família"], correta: 1 },
        ],
      },
    ],
  },
};

export const NOTA_MINIMA = 4;
export const aprovado = (acertos: number) => acertos >= NOTA_MINIMA;
/** Etapa (índice) liberada: a primeira não concluída; as concluídas continuam abertas. */
export const etapaLiberada = (concluidas: number[], i: number) => i === 0 || concluidas.includes(i - 1) || concluidas.includes(i);
