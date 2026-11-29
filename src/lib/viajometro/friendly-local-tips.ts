/**
 * Textos 100% simples, acolhedores e fáceis de entender para todas as 17 cidades
 * principais (sem modificar os arquivos originais em `src/data/cities/`).
 *
 * Substitui instruções internas de operação (ex.: "validar", "no fechamento",
 * "voucher", "POD", "C5", "nós", códigos de passeios) por dicas claras para qualquer viajante.
 */

export interface FriendlyWeekdayOverride {
  weekdays: number[];
  shortTag: string;
  friendlyNote: string;
}

export interface FriendlyCareOverride {
  title: string;
  detail: string;
}

export const FRIENDLY_WEEKDAY_OVERRIDES: Record<string, FriendlyWeekdayOverride> = {
  "LOCK-GR-03": {
    weekdays: [2],
    shortTag: "Parques em Gramado, Canela e Cânions",
    friendlyNote:
      "O Cânion Itaimbezinho fecha às terças-feiras. Fora de temporada, vale conferir no site ou Instagram se parques como Olivas de Gramado e Le Jardin estarão abertos no dia da sua visita.",
  },
  "LOCK-FO-01": {
    weekdays: [3],
    shortTag: "Beach Park fechado às quartas",
    friendlyNote:
      "O Beach Park costuma fechar às quartas-feiras (e em algumas quintas fora de temporada). Vale conferir o calendário no site oficial antes de comprar o ingresso.",
  },
  "LOCK-FO-02": {
    weekdays: [1],
    shortTag: "Museus e teatros fechados às segundas",
    friendlyNote:
      "Na segunda-feira, o Theatro José de Alencar, o Dragão do Mar e a Pinacoteca fecham — ótimo dia para curtir a Praia do Futuro ou o Mercado Central!",
  },
  "LOCK-FZ-04": {
    weekdays: [0],
    shortTag: "Comércio do Paraguai fechado aos domingos",
    friendlyNote:
      "Aos domingos, o comércio de Ciudad del Este (Paraguai) e a Mesquita fecham — deixe esse dia para as Cataratas ou o Parque das Aves!",
  },
  "LOCK-FZ-05": {
    weekdays: [1],
    shortTag: "Templo Budista e Ecomuseu fechados às segundas",
    friendlyNote:
      "Às segundas-feiras, o Templo Budista e o Ecomuseu de Itaipu fecham — excelente dia para curtir as Cataratas!",
  },
  "LOCK-02": {
    weekdays: [1],
    shortTag: "Centro histórico e Estação Cabo Branco",
    friendlyNote:
      "O Centro Cultural São Francisco, a Estação Cabo Branco e os museus de Areia fecham às segundas-feiras — ótimo dia para curtir as praias e piscinas naturais!",
  },
  "LOCK-03": {
    weekdays: [1],
    shortTag: "Estação Cabo Branco fechada às segundas",
    friendlyNote:
      "A Estação Cabo Branco e o Centro Cultural São Francisco fecham às segundas-feiras — dia perfeito para curtir o mar!",
  },
  "LOCK-07": {
    weekdays: [1],
    shortTag: "Museus de Areia fechados às segundas",
    friendlyNote:
      "O Teatro Minerva e os museus históricos de Areia fecham às segundas-feiras — programe esse passeio de terça a domingo!",
  },
  "LOCK-MC-02": {
    weekdays: [1],
    shortTag: "Museus fechados às segundas-feiras",
    friendlyNote:
      "Museus do centro histórico (como o Museu Théo Brandão e o MISA) fecham às segundas-feiras — dia perfeito para as praias de Ponta Verde, Gunga ou Maragogi!",
  },
  "LOCK-RN-05": {
    weekdays: [1],
    shortTag: "Forte dos Reis Magos fechado às segundas",
    friendlyNote:
      "O Forte dos Reis Magos fecha às segundas-feiras (nos outros dias, encerra às 16h) — deixe a visita para terça a domingo!",
  },
  "LOCK-OP-03": {
    weekdays: [1],
    shortTag: "Igrejas e museus fechados às segundas",
    friendlyNote:
      "Igrejas históricas, museus e o Instituto Inhotim fecham às segundas-feiras — aproveite o dia para mirantes, cafés mineiros e passeios ao ar livre.",
  },
  "LOCK-OP-04": {
    weekdays: [1, 2],
    shortTag: "Instituto Inhotim fechado segunda e terça",
    friendlyNote:
      "O Instituto Inhotim fecha às segundas e terças-feiras (abre de quarta a domingo, com entrada gratuita às quartas mediante reserva antecipada).",
  },
  "LOCK-PG-03": {
    weekdays: [1],
    shortTag: "Instituto Ricardo Brennand fechado às segundas",
    friendlyNote:
      "Se você planeja um bate-volta ao Instituto Ricardo Brennand (Recife), lembre que ele fecha às segundas-feiras — ótimo dia para curtir as praias de Porto!",
  },
  "LOCK-PS-06": {
    weekdays: [0],
    shortTag: "Reserva Pataxó da Jaqueira fechada aos domingos",
    friendlyNote:
      "A Reserva Indígena Pataxó da Jaqueira fecha aos domingos e precisa de agendamento prévio — programe essa visita de segunda a sábado!",
  },
  "LOCK-RE-01": {
    weekdays: [1],
    shortTag: "Museus e Instituto Brennand fechados às segundas",
    friendlyNote:
      "O Instituto Ricardo Brennand, o Paço do Frevo, o Cais do Sertão e a Oficina Brennand fecham às segundas-feiras — deixe esse dia para praias ou passeio de barco!",
  },
  "LOCK-RE-02": {
    weekdays: [1],
    shortTag: "Centros culturais do Recife fechados às segundas",
    friendlyNote:
      "O Paço do Frevo, o Cais do Sertão e a Capela Dourada fecham às segundas-feiras — aproveite o dia em Olinda ao ar livre ou nas praias vizinhas!",
  },
  "LOCK-RE-04": {
    weekdays: [1],
    shortTag: "Oficina Francisco Brennand fechada às segundas",
    friendlyNote:
      "A Oficina Cerâmica Francisco Brennand fecha às segundas-feiras — visite de terça a domingo!",
  },
  "LOCK-RE-03": {
    weekdays: [1, 6],
    shortTag: "Sinagoga Kahal Zur Israel",
    friendlyNote:
      "A Sinagoga Kahal Zur Israel fecha aos sábados (e segundas) — você pode conhecer a fachada e visitar o interior de terça a sexta ou no domingo.",
  },
  "LOCK-SA-02": {
    weekdays: [1],
    shortTag: "Museus de Salvador fechados às segundas",
    friendlyNote:
      "Vários museus fecham às segundas-feiras (como a Casa do Rio Vermelho e o Farol da Barra). Deixe esse dia para curtir as praias ou caminhar pelo Pelourinho!",
  },
  "LOCK-CF-05": {
    weekdays: [1],
    shortTag: "Museu de Arte Religiosa fechado às segundas",
    friendlyNote:
      "O Museu de Arte Religiosa (MART) fecha às segundas-feiras — ótimo dia para curtir a Praia do Forte, o Bairro da Passagem e a Ilha do Japonês!",
  },
  "LOCK-PI-07": {
    weekdays: [1],
    shortTag: "Museus e Fazenda Bananal fechados às segundas",
    friendlyNote:
      "A Casa da Cultura, o Museu de Arte Sacra e a Fazenda Bananal fecham às segundas-feiras — excelente dia para fazer passeio de barco pelas ilhas!",
  },
};

export const FRIENDLY_CARE_OVERRIDES: Record<string, FriendlyCareOverride> = {
  // Arraial do Cabo - RJ
  "LOCK-AC-01": {
    title: "Quando o vento fecha os passeios de barco",
    detail:
      "Se o mar agitar e a Marinha suspender as saídas de barco, não se preocupe: dá para aproveitar mirantes, Praia Grande e passeios de buggy por terra.",
  },
  "LOCK-AC-02": {
    title: "Regras de visita na Ilha do Farol",
    detail:
      "Por ser área protegida pela Marinha, a permanência na Ilha do Farol é de cerca de 40 minutos e não é permitido levar comida, som ou animais.",
  },
  "LOCK-AC-03": {
    title: "Estacionamento no Pontal do Atalaia lota cedo",
    detail:
      "Aos sábados e feriados, as vagas para carros no alto do Pontal do Atalaia costumam acabar antes das 8h30. Chegue bem cedinho ou vá de buggy/barco.",
  },
  "LOCK-AC-04": {
    title: "Escadaria das Prainhas tem cerca de 255 degraus",
    detail:
      "O acesso por terra até as Prainhas do Pontal do Atalaia exige fôlego na volta. Para idosos, crianças pequenas ou quem prefere conforto, ir de barco é bem melhor.",
  },
  "LOCK-AC-05": {
    title: "Movimento no Cais da Praia dos Anjos",
    detail:
      "Aos sábados e feriados após 9h30 o embarque fica bem disputado. Se puder, escolha barcos saindo às 8h30 ou prefira passeios entre terça e quinta-feira.",
  },

  // Búzios - RJ
  "LOCK-BZ-01": {
    title: "Escolha barcos tranquilos em vez de escunas barulhentas",
    detail:
      "Se você busca sossego para curtir o mar de Búzios, dê preferência a lanchas ou barcos com limite menor de passageiros.",
  },
  "LOCK-BZ-02": {
    title: "Quando o mar aberto fica agitado",
    detail:
      "Em dias de vento forte do sul, alguns passeios saindo do píer central podem mudar de rota para enseadas mais abrigadas — ou troque por passeio panorâmico por terra.",
  },
  "LOCK-BZ-03": {
    title: "Dias de navios de cruzeiro no centro",
    detail:
      "De novembro a abril, dias com navios atracados deixam o Píer do Centro e a Rua das Pedras bem cheios. Embarque cedo (por volta de 8h30) ou escolha praias mais calmas.",
  },
  "LOCK-BZ-04": {
    title: "Rua das Pedras e Orla Bardot são exclusivas para caminhar",
    detail:
      "Carros não entram no trecho turístico do centro. Quem vai de transfer ou carro deve combinar encontro nas praças próximas, como a Praça Santos Dumont.",
  },
  "LOCK-BZ-05": {
    title: "Acesso à Praia da Azeda tem escadaria",
    detail:
      "Para chegar a pé pela trilha dos Ossos até a Azeda e Azedinha, há cerca de 100 degraus. Para idosos, gestantes e carrinhos de bebê, o táxi-marítimo facilita muito.",
  },

  // Cabo Frio - RJ
  "LOCK-CF-01": {
    title: "Travessia para a Ilha do Japonês",
    detail:
      "Na maré bem baixa dá para atravessar a pé com água na cintura; quando a maré sobe, use os barquinhos autorizados. Aos sábados o estacionamento lota depois das 9h30.",
  },
  "LOCK-CF-02": {
    title: "Vagas na Praia do Forte e Conchas acabam rápido",
    detail:
      "Em fins de semana de sol e feriados, parar o carro perto da areia fica difícil depois das 9h. Vá cedo ou escolha hospedagem que já permita sair a pé.",
  },
  "LOCK-CF-03": {
    title: "Plano B abrigado no Canal do Itajuru",
    detail:
      "Se o vento deixar o mar aberto agitado e impedir passeios para fora da costa, os passeios pelo calmo Canal do Itajuru continuam funcionando normalmente.",
  },
  "LOCK-CF-04": {
    title: "Ruas estreitas no histórico Bairro da Passagem",
    detail:
      "As vielas coloniais do Bairro da Passagem têm espaço bem reduzido para carros e vans. O ideal é combinar o encontro nas avenidas principais do canal.",
  },
  "LOCK-CF-05": {
    title: "Museu de Arte Religiosa (MART) fecha às segundas",
    detail:
      "Se quiser visitar o antigo convento histórico no centro de Cabo Frio, programe entre terça e domingo e deixe a segunda para curtir praia e mirantes.",
  },

  // Fortaleza - CE
  "LOCK-FO-01": {
    title: "Beach Park costuma fechar às quartas-feiras",
    detail:
      "O parque aquático normalmente não abre às quartas (e em algumas quintas fora de temporada). Confira sempre o calendário no site oficial antes de comprar o ingresso.",
  },
  "LOCK-FO-02": {
    title: "Museus e teatros fecham às segundas-feiras",
    detail:
      "Theatro José de Alencar, Dragão do Mar e Pinacoteca ficam fechados na segunda. Aproveite esse dia para a Praia do Futuro, Mercado Central ou bate-voltas no litoral.",
  },
  "LOCK-FO-03": {
    title: "Onde tomar banho de mar com mais tranquilidade",
    detail:
      "Na orla central (Iracema e Meireles), confira sempre a qualidade da água para banho. Para mergulhar o dia inteiro, a Praia do Futuro e as praias vizinhas são as melhores.",
  },
  "LOCK-FO-04": {
    title: "Evite tentar ir e voltar para Jericoacoara no mesmo dia",
    detail:
      "Jericoacoara fica a cerca de 300 km de Fortaleza (quase 9 horas só de estrada ida e volta). Vale dormir lá ou separar os bate-voltas longos em dias alternados.",
  },
  "LOCK-FO-05": {
    title: "Ventos fortes entre agosto e novembro",
    detail:
      "Nessa época o vento constante deixa o calor muito gostoso, mas vale levar óculos de sol fechados e chapéu bem preso para os passeios de buggy nas dunas.",
  },

  // Foz do Iguaçu - PR
  "LOCK-FZ-01": {
    title: "Documentos aceitos na fronteira com Argentina e Paraguai",
    detail:
      "Leve RG físico com menos de 10 anos de emissão ou passaporte válido. CNH e RG digital no celular não são aceitos na aduana argentina, e menores precisam de autorização.",
  },
  "LOCK-FZ-02": {
    title: "Como economizar tempo na ponte para a Argentina",
    detail:
      "Passeios em veículos turísticos credenciados passam por uma faixa própria na aduana, evitando filas de 1h30 a 3h na fronteira em dias movimentados.",
  },
  "LOCK-FZ-03": {
    title: "Volume da água e segurança nas passarelas das Cataratas",
    detail:
      "Após chuvas muito fortes na bacia do Rio Iguaçu, a passarela da Garganta do Diabo (lado argentino) pode fechar por segurança. Nesses dias, Itaipu e Parque das Aves compensam muito.",
  },
  "LOCK-FZ-04": {
    title: "Horário do comércio em Ciudad del Este (Paraguai)",
    detail:
      "As lojas no Paraguai abrem bem cedo e fecham por volta das 16h–16h30, além de fecharem aos domingos. Vá pela manhã (entre 7h30 e 8h) para aproveitar com calma.",
  },
  "LOCK-FZ-05": {
    title: "Templo Budista e Mesquita têm dias específicos",
    detail:
      "O Templo Budista e o Ecomuseu fecham às segundas-feiras, e a Mesquita fecha aos domingos (e exige roupas sem ombros ou pernas à mostra para entrar).",
  },

  // Gramado & Canela - RS
  "LOCK-GR-01": {
    title: "Escolha passeios sem paradas comerciais forçadas",
    detail:
      "Ao contratar passeios pela região, dê preferência a roteiros focados nos atrativos turísticos em vez de tours cheios de paradas em lojas de fábrica.",
  },
  "LOCK-GR-02": {
    title: "Atenção à neblina antes de ir aos cânions",
    detail:
      "No frio ou após chuvas, a neblina pode cobrir a vista dos cânions de Cambará. Se o tempo fechar cedo, troque o dia por vinícolas, Maria Fumaça ou parques fechados.",
  },
  "LOCK-GR-03": {
    title: "Itaimbezinho fecha às terças e parques variam fora de época",
    detail:
      "O Parque Nacional de Aparados da Serra (Itaimbezinho) não abre às terças-feiras. Em baixa temporada, confira também no site se parques como Olivas e Le Jardin funcionam no dia.",
  },
  "LOCK-GR-04": {
    title: "Ingressos da Maria Fumaça acabam antes nas férias",
    detail:
      "Em julho e durante o Natal Luz (novembro a janeiro), os bilhetes do passeio de trem costumam esgotar de 15 a 30 dias antes. Garanta seu lugar com antecedência.",
  },
  "LOCK-GR-05": {
    title: "Ruas interditadas à noite no Natal Luz e Festival de Cinema",
    detail:
      "Entre novembro e janeiro (à noite) e durante o Festival de Cinema em agosto, o centro de Gramado tem bloqueios para carros. Prefira caminhar ou combinar pontos próximos.",
  },

  // Jericoacoara - CE
  "LOCK-JE-01": {
    title: "Carros comuns não podem entrar na Vila de Jericoacoara",
    detail:
      "Por regra ambiental do Parque Nacional, carros particulares ficam estacionados em Jijoca e o trecho final pela areia até a vila é feito em veículos 4x4 autorizados.",
  },
  "LOCK-JE-02": {
    title: "Taxa de Turismo Sustentável de Jijoca",
    detail:
      "Todos os visitantes pagam a taxa ambiental municipal por dia de estadia. Pagar pela internet antes de viajar evita filas na entrada do parque.",
  },
  "LOCK-JE-03": {
    title: "Nível das lagoas no fim do ano (novembro e dezembro)",
    detail:
      "Como o segundo semestre é bem seco, algumas lagoas sazonais secam entre novembro e dezembro. Nesses meses, priorize a Lagoa do Paraíso e a Lagoa Azul, que têm água o ano todo.",
  },
  "LOCK-JE-04": {
    title: "Caminhada pela praia até a Pedra Furada depende da maré",
    detail:
      "Para ir caminhando pela beira do mar com segurança, a maré precisa estar baixa. Na maré alta, faça a trilha por cima do Morro do Serrote (leve água e chapéu).",
  },
  "LOCK-JE-05": {
    title: "Sol se pondo dentro do arco da Pedra Furada",
    detail:
      "Entre meados de junho e meados de agosto, o sol alinha exatamente dentro do arco da pedra! Chegue por volta das 16h30 para garantir um bom lugar antes de encher.",
  },

  // João Pessoa - PB
  "LOCK-01": {
    title: "Orla fechada para carros de madrugada até as 8h",
    detail:
      "Todos os dias das 5h às 8h da manhã, a Avenida Cabo Branco e parte de Tambaú ficam livres só para caminhada, corrida e bicicleta. Para sair cedo de carro, use as ruas laterais.",
  },
  "LOCK-02": {
    title: "Centro Cultural São Francisco fecha às segundas-feiras",
    detail:
      "A famosa igreja barroca e o convento no Centro Histórico ficam fechados toda segunda-feira. Visite entre terça e domingo.",
  },
  "LOCK-03": {
    title: "Estação Cabo Branco também fecha às segundas",
    detail:
      "O mirante cultural desenhado por Oscar Niemeyer fecha toda segunda-feira para visitação interna. Deixe a segunda livre para as praias do Litoral Sul ou Norte.",
  },
  "LOCK-04": {
    title: "Última entrada no Hotel Globo às 17h15",
    detail:
      "Para curtir o clássico pôr do sol do Hotel Globo no Centro Histórico, comece seu passeio pela cidade até o início da tarde e chegue antes das 17h.",
  },
  "LOCK-05": {
    title: "Em João Pessoa anoitece bem cedo o ano inteiro",
    detail:
      "Por ser o ponto mais ao leste do Brasil, o sol se põe entre 17h15 e 17h45 durante todo o ano. Quem vai ver o pôr do sol no Jacaré precisa embarcar até as 16h.",
  },

  // Maceió - AL
  "LOCK-MC-01": {
    title: "Rua Fechada de Ponta Verde aos domingos",
    detail:
      "Todos os domingos, das 8h às 17h, a avenida da praia fecha para carros e vira área de lazer para famílias. Passeios saindo de hotéis na orla embarcam na rua de trás.",
  },
  "LOCK-MC-02": {
    title: "Museus históricos fechados às segundas-feiras",
    detail:
      "O Museu Théo Brandão, o MUPA e o MISA não abrem às segundas-feiras. Reserve esse dia para curtir as praias ou fazer passeios de jangada.",
  },
  "LOCK-MC-03": {
    title: "Mirante do Gunga encerra entrada às 16h30",
    detail:
      "Para pegar a vista mais bonita dos coqueirais com sol alto e evitar excursões lotadas, o ideal é chegar à Praia do Gunga ainda pela manhã.",
  },
  "LOCK-MC-04": {
    title: "Movimento extra em dias de navio de cruzeiro",
    detail:
      "Entre novembro e abril, dias com navios atracados deixam as piscinas naturais de Pajuçara bem concorridas. Nesses dias, vale explorar praias mais tranquilas do litoral.",
  },
  "LOCK-MC-05": {
    title: "Saia antes para o aeroporto em horários de trânsito",
    detail:
      "Entre 7h e 9h30 e das 17h às 19h30, as avenidas rumo ao aeroporto costumam congestionar bastante — coloque pelo menos 35 minutos extras de margem na volta.",
  },

  // Maragogi - AL
  "LOCK-MG-01": {
    title: "As piscinas naturais só aparecem na maré baixa",
    detail:
      "As Galés, Taocas e Barra Grande só ficam visíveis e bonitas quando a maré baixa está bem sequinha (preferencialmente abaixo de 0,4 m). Confira nossa tabela lunar antes de reservar!",
  },
  "LOCK-MG-02": {
    title: "Caminho de Moisés depende de maré muito baixa",
    detail:
      "O famoso banco de areia em Barra Grande só se forma por completo nas marés mais secas (abaixo de 0,3 m). Fique atento ao horário de voltar antes da maré subir.",
  },
  "LOCK-MG-03": {
    title: "Balsa do Rio Manguaba em dias movimentados",
    detail:
      "Quem vai de Maragogi até a Praia dos Carneiros atravessando de balsa pode pegar fila de 1h em sábados e feriados se sair tarde — tente embarcar antes das 8h15.",
  },
  "LOCK-MG-04": {
    title: "Liberação na portaria de grandes resorts",
    detail:
      "Se você ficar em resorts all-inclusive mais afastados, lembre de confirmar com antecedência os dados do motorista na portaria para não atrasar o embarque dos passeios.",
  },
  "LOCK-MG-05": {
    title: "Separe tempo para chegar aos aeroportos (Recife ou Maceió)",
    detail:
      "Maragogi fica a cerca de 125 km dos dois aeroportos. Programe o retorno saindo pelo menos 4h15 antes do horário do seu voo (e um pouco antes em dias de chuva).",
  },

  // Natal & Pipa - RN
  "LOCK-RN-01": {
    title: "Escolha sempre bugueiros credenciados",
    detail:
      "Para andar com segurança nas dunas de Genipabu, confirme se o bugueiro possui credenciamento oficial do estado e evite abordagens informais na rua.",
  },
  "LOCK-RN-02": {
    title: "Acesso a pé à Baía dos Golfinhos em Pipa exige maré baixa",
    detail:
      "A entrada pela praia fica cercada pelas falésias e a água sobe rápido quando a maré enche. Só caminhe até lá na maré baixa e volte antes da subida do mar.",
  },
  "LOCK-RN-03": {
    title: "Proibido subir ou descer no Morro do Careca",
    detail:
      "O cartão-postal de Ponta Negra é área ambiental protegida — é proibido subir na duna ou escorregar nela. A vista mais linda fica da própria areia da praia.",
  },
  "LOCK-RN-04": {
    title: "Parrachos de Maracajaú e Perobas têm limite de visitantes",
    detail:
      "Além de depender da maré baixa, a área preservada tem limite diário de barcos e pessoas. Em fins de semana e férias, garanta o passeio com antecedência.",
  },
  "LOCK-RN-05": {
    title: "Forte dos Reis Magos fecha às segundas-feiras",
    detail:
      "A fortaleza histórica funciona de terça a domingo e encerra às 16h. Planeje visitar mais cedo para aproveitar o visual sem pressa.",
  },

  // Ouro Preto, Tiradentes & Capitólio - MG
  "LOCK-OP-01": {
    title: "Passeio de lancha pelos Cânions de Capitólio segue regras rígidas",
    detail:
      "Por segurança, embarcações mantêm distância mínima de 50 metros dos paredões rochosos, usam colete salva-vidas e podem suspender saídas em caso de alerta de tempestade.",
  },
  "LOCK-OP-02": {
    title: "Cuidado redobrado em cachoeiras após chuvas fortes",
    detail:
      "Quando chove forte na região de serra (especialmente no verão), existe risco de subida rápida do nível da água nas cachoeiras. Nesses dias, prefira mirantes, cafés ou rotas seguras.",
  },
  "LOCK-OP-03": {
    title: "Igrejas e museus de Ouro Preto fecham às segundas-feiras",
    detail:
      "Na segunda-feira quase todo o circuito de igrejas barrocas e museus históricos fica fechado. Use esse dia para caminhar pelas ruas, visitar minas ou conhecer a Serra do Cipó.",
  },
  "LOCK-OP-04": {
    title: "Instituto Inhotim fecha às segundas e terças-feiras",
    detail:
      "O maior museu a céu aberto do mundo funciona de quarta a domingo (às quartas a entrada é gratuita, mas pede reserva antecipada pela internet).",
  },
  "LOCK-OP-05": {
    title: "Trem Maria Fumaça entre Tiradentes e São João del-Rei",
    detail:
      "O trem turístico histórico funciona normalmente de sexta a domingo e feriados, e os ingressos costumam esgotar semanas antes em alta temporada.",
  },

  // Paraty & Ilha Grande - RJ
  "LOCK-PI-01": {
    title: "Passeios de barco no verão saem cedo para evitar chuva da tarde",
    detail:
      "Entre dezembro e março são comuns pancadas rápidas no fim da tarde. Sair por volta das 9h e voltar até o meio da tarde garante mar calmo e muito sol nas ilhas.",
  },
  "LOCK-PI-02": {
    title: "Evite cachoeiras em dias de chuva forte na serra",
    detail:
      "Chuvas intensas na Serra da Bocaina podem encher rapidamente os poços e cachoeiras. Se o tempo virar, vale conhecer a Fazenda Bananal e os alambiques tradicionais.",
  },
  "LOCK-PI-03": {
    title: "Quando há ressaca no mar aberto",
    detail:
      "Em dias de ondas maiores na parte voltada para o oceano, as lanchas mudam o roteiro para baías calminhas e abrigadas, como a Lagoa Azul e o Saco do Mamanguá.",
  },
  "LOCK-PI-04": {
    title: "Centro Histórico de Paraty e Ilha Grande sem carros",
    detail:
      "No centrinho de Paraty não passam carros e na Ilha Grande todos os deslocamentos são feitos a pé ou de barco. Use calçados bem firmes e confortáveis para o calçamento de pedras.",
  },
  "LOCK-PI-05": {
    title: "Ruas de pedra alagam bonito na Lua Nova e Lua Cheia",
    detail:
      "Nas marés cheias de Lua Nova ou Cheia, a água do mar entra mansinha pelas ruas do Centro Histórico criando o famoso espelho d'água — um charme único para fotos!",
  },

  // Porto de Galinhas - PE
  "LOCK-PG-01": {
    title: "Calçadões do centro são exclusivos para pedestres",
    detail:
      "As ruas das Piscinas Naturais e da Vila são fechadas para carros 24 horas. Quem chega de transfer ou passeio faz o embarque e desembarque nas entradas laterais da avenida.",
  },
  "LOCK-PG-02": {
    title: "Portaria de resorts em Muro Alto",
    detail:
      "Se você se hospedar em resorts de Muro Alto, confirme os dados do transfer ou passeio na portaria na véspera para a entrada ser liberada na hora.",
  },
  "LOCK-PG-03": {
    title: "Instituto Ricardo Brennand (Recife) fecha às segundas",
    detail:
      "Se você incluir um bate-volta cultural para Recife e Olinda no roteiro, programe para terça a domingo (das 13h às 17h no castelo).",
  },
  "LOCK-PG-04": {
    title: "Controle de horários para as Piscinas Naturais da Vila",
    detail:
      "Para pegar a jangada no auge da maré baixa sem perder tempo na fila da praia, vale chegar cerca de 45 a 60 minutos antes do horário mínimo da maré.",
  },
  "LOCK-PG-05": {
    title: "Trânsito na saída para Recife às sextas e domingos",
    detail:
      "A rodovia PE-009 e o Trevo de Ipojuca costumam ficar bem carregados às sextas (16h–20h) e domingos (15h–19h). Saia com uns 40 minutos extras para o aeroporto.",
  },

  // Porto Seguro, Trancoso & Caraíva - BA
  "LOCK-PS-01": {
    title: "Filas na balsa para Arraial d'Ajuda e Trancoso",
    detail:
      "Em alta temporada e fins de semana, a fila da balsa do Rio Buranhém pode levar mais de 1 hora. Tente cruzar antes das 7h50 ou pegue a estrada alternativa pela BR-367.",
  },
  "LOCK-PS-02": {
    title: "Parque Marinho de Recife de Fora exige maré baixa e vaga garantida",
    detail:
      "As piscinas naturais só abrem à visitação na maré baixa e têm limite diário de visitantes. Reserve com antecedência para não ficar sem vaga.",
  },
  "LOCK-PS-03": {
    title: "Estradas de terra para a Praia do Espelho e Caraíva",
    detail:
      "Os últimos trechos até o Espelho e Caraíva são de estrada de terra. Após dias seguidos de chuva forte, prefira ir em veículo 4x4 ou trocar o dia por Trancoso e Centro Histórico.",
  },
  "LOCK-PS-04": {
    title: "Temporada das Baleias-Jubarte vai de julho a outubro",
    detail:
      "Os passeios de avistamento de baleias em alto-mar acontecem apenas entre julho e outubro (dependendo de mar calmo). Nos demais meses ficam suspensos naturalmente.",
  },
  "LOCK-PS-05": {
    title: "Quadrado de Trancoso e Vila de Caraíva sem carros",
    detail:
      "Em Caraíva não entram carros (você deixa o carro no estacionamento antes do rio e atravessa de canoa) e o Quadrado de Trancoso também é só para caminhar.",
  },

  // Recife & Olinda - PE
  "LOCK-RE-01": {
    title: "Instituto Ricardo Brennand fecha às segundas-feiras",
    detail:
      "O castelo com acervo histórico e obras de arte abre de terça a domingo, normalmente das 13h às 17h. Combine de manhã com a Oficina Cerâmica Francisco Brennand!",
  },
  "LOCK-RE-02": {
    title: "Museus do Recife Antigo fecham às segundas",
    detail:
      "O Paço do Frevo, o Cais do Sertão e a Capela Dourada fecham toda segunda-feira. Nesse dia, o passeio de catamarã ou praias vizinhas funcionam muito bem.",
  },
  "LOCK-RE-03": {
    title: "Sinagoga Kahal Zur Israel fecha segundas e sábados",
    detail:
      "Por tradição religiosa, a primeira sinagoga das Américas fecha aos sábados (Shabat) e às segundas-feiras. Visite de terça a sexta ou no domingo.",
  },
  "LOCK-RE-04": {
    title: "Oficina Cerâmica Francisco Brennand fecha às segundas",
    detail:
      "O complexo artístico em meio à mata também não abre às segundas-feiras. Reserve terça a domingo para conhecer os jardins e esculturas.",
  },
  "LOCK-RE-05": {
    title: "Comece o passeio em Olinda pelo alto para não cansar",
    detail:
      "As ladeiras do Sítio Histórico são bem íngremes e fazem muito calor. Descer a partir do Alto da Sé até o Carmo torna o passeio leve e super agradável!",
  },

  // Salvador - BA
  "LOCK-SA-01": {
    title: "Dica tranquila para curtir o Pelourinho e a Igreja do Bonfim",
    detail:
      "No Pelourinho e no Bonfim há muitos vendedores oferecendo fitinhas ou pinturas corporais que depois cobram caro. Agradeça educadamente se não quiser e siga acompanhado pelo guia.",
  },
  "LOCK-SA-02": {
    title: "Principais museus de Salvador fecham às segundas-feiras",
    detail:
      "A Casa do Rio Vermelho (Jorge Amado), o Museu Afro-Brasileiro e outros centros fecham toda segunda. Deixe a segunda-feira para praias ou passeio panorâmico pelo centro histórico.",
  },
  "LOCK-SA-03": {
    title: "Horários de visita da Igreja de São Francisco (Igreja de Ouro)",
    detail:
      "Confira antes os horários de missas ou eventual restauração para garantir a entrada na igreja mais famosa do Pelourinho.",
  },
  "LOCK-SA-04": {
    title: "Travessia tranquila para Morro de São Paulo quando o mar balança",
    detail:
      "Em dias de vento forte ou ondas altas, o catamarã direto balança bastante. A alternativa sem enjoo é ir pelo trajeto misto (ferry/terra + lancha rápida de apenas 15 min no mar abrigado).",
  },
  "LOCK-SA-05": {
    title: "Dias de navios de cruzeiro em Salvador",
    detail:
      "De novembro a abril, quando há navios atracados no porto, o Pelourinho enche entre 9h30 e 13h. Prefira ir bem cedo (8h) ou depois do almoço!",
  },
};
