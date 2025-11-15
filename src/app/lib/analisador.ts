// Sistema de análise inteligente para gerar insights parciais

interface Analise {
  analiseParcial: string;
  insightEstrategico: string;
}

interface DadosFinanceiros {
  custoVidaMensal: number;
  reservaEmergencia: number;
  dividas: number;
  investimentoMensal: number;
}

interface ProjecaoRendaPassiva {
  tempoParaLiberdade: number;
  capitalNecessario: number;
  rendaMensalPassiva: number;
  status: 'crítico' | 'atenção' | 'bom' | 'excelente';
  statusTexto: string;
  dicas: string[];
}

export function calcularRendaPassiva(dados: DadosFinanceiros): ProjecaoRendaPassiva {
  const { custoVidaMensal, reservaEmergencia, dividas, investimentoMensal } = dados;

  // Taxa de retorno anual conservadora (6% ao ano = 0.5% ao mês)
  const taxaRetornoMensal = 0.005;
  const taxaRetornoAnual = 0.06;

  // Capital necessário para gerar renda passiva (usando regra dos 4%)
  const capitalNecessario = custoVidaMensal * 300; // 25 anos de despesas (regra 4%)

  // Renda mensal passiva que o capital geraria
  const rendaMensalPassiva = capitalNecessario * taxaRetornoMensal;

  // Calcular tempo para atingir o capital necessário
  let tempoParaLiberdade = 0;
  if (investimentoMensal > 0) {
    // Fórmula de valor futuro de anuidade
    // FV = PMT × [((1 + r)^n - 1) / r]
    // Resolvendo para n: n = log(1 + (FV × r) / PMT) / log(1 + r)
    const n = Math.log(1 + (capitalNecessario * taxaRetornoMensal) / investimentoMensal) / Math.log(1 + taxaRetornoMensal);
    tempoParaLiberdade = Math.ceil(n / 12); // Converter meses para anos
  } else {
    tempoParaLiberdade = 999; // Infinito se não investir
  }

  // Determinar status
  let status: 'crítico' | 'atenção' | 'bom' | 'excelente';
  let statusTexto: string;

  if (dividas > custoVidaMensal * 12 || reservaEmergencia < 3) {
    status = 'crítico';
    statusTexto = 'Situação Crítica - Ação Urgente Necessária';
  } else if (investimentoMensal < custoVidaMensal * 0.2 || reservaEmergencia < 6) {
    status = 'atenção';
    statusTexto = 'Requer Atenção - Ajustes Necessários';
  } else if (investimentoMensal >= custoVidaMensal * 0.2 && investimentoMensal < custoVidaMensal * 0.5) {
    status = 'bom';
    statusTexto = 'Bom Caminho - Continue Assim';
  } else {
    status = 'excelente';
    statusTexto = 'Excelente! - Ritmo Acelerado';
  }

  // Gerar dicas personalizadas
  const dicas: string[] = [];

  if (dividas > 0) {
    dicas.push(`Priorize eliminar suas dívidas de R$ ${dividas.toLocaleString('pt-BR')}. Cada real pago em juros é um real que deixa de trabalhar para você. Considere método bola de neve ou avalanche.`);
  }

  if (reservaEmergencia < 6) {
    dicas.push(`Construa uma reserva de emergência de 6-12 meses. Atualmente você tem ${reservaEmergencia} meses. Isso dá segurança para investir com tranquilidade.`);
  }

  if (investimentoMensal < custoVidaMensal * 0.3) {
    const aumentoSugerido = Math.ceil(custoVidaMensal * 0.3 - investimentoMensal);
    dicas.push(`Aumente seu aporte mensal em R$ ${aumentoSugerido.toLocaleString('pt-BR')}. Isso reduziria seu tempo para liberdade financeira em aproximadamente ${Math.ceil(tempoParaLiberdade * 0.3)} anos.`);
  }

  if (custoVidaMensal > 0) {
    const economiasPossiveis = custoVidaMensal * 0.15;
    dicas.push(`Revise seus gastos mensais. Reduzir 15% (R$ ${economiasPossiveis.toLocaleString('pt-BR')}) e investir essa diferença pode acelerar sua aposentadoria em anos.`);
  }

  dicas.push(`Diversifique seus investimentos entre renda fixa (segurança) e renda variável (crescimento). O equilíbrio ideal depende do seu perfil de risco e tempo até a aposentadoria.`);

  dicas.push(`Considere criar fontes de renda extra. Cada R$ 1.000 adicionais investidos por mês pode reduzir seu tempo para liberdade financeira em aproximadamente ${Math.ceil(tempoParaLiberdade * 0.15)} anos.`);

  return {
    tempoParaLiberdade: tempoParaLiberdade > 100 ? 100 : tempoParaLiberdade,
    capitalNecessario,
    rendaMensalPassiva,
    status,
    statusTexto,
    dicas: dicas.slice(0, 5), // Máximo 5 dicas
  };
}

export function analisarResposta(
  perguntaId: number,
  resposta: string,
  tipo: string
): Analise {
  const respostaLower = resposta.toLowerCase();
  const respostaNum = parseFloat(resposta);

  // Análises específicas por pergunta
  switch (perguntaId) {
    case 1: // Situação financeira atual
      return {
        analiseParcial: gerarAnaliseSituacao(respostaLower),
        insightEstrategico:
          "Sua percepção emocional sobre finanças é o primeiro indicador de maturidade financeira. Sentimentos negativos frequentemente precedem mudanças transformadoras, enquanto a complacência pode mascarar riscos latentes.",
      };

    case 2: // Reserva de emergência
      return {
        analiseParcial: gerarAnaliseReserva(respostaNum),
        insightEstrategico:
          "A reserva de emergência é o alicerce da segurança financeira. Sem ela, qualquer imprevisto pode desencadear um efeito dominó de endividamento e comprometer anos de planejamento.",
      };

    case 3: // Fonte de renda
      return {
        analiseParcial: gerarAnaliseRenda(respostaLower),
        insightEstrategico:
          "A natureza da sua fonte de renda determina seu perfil de risco e as estratégias de proteção patrimonial mais adequadas. Renda ativa exige abordagens diferentes de renda passiva ou empresarial.",
      };

    case 4: // Outras fontes de renda
      return {
        analiseParcial: gerarAnaliseRendaExtra(respostaLower),
        insightEstrategico:
          "Diversificação de fontes de renda é um dos pilares da independência financeira. Múltiplas fontes reduzem vulnerabilidade e aceleram acumulação de patrimônio.",
      };

    case 5: // Estabilidade profissional
      return {
        analiseParcial: gerarAnaliseEstabilidade(respostaLower),
        insightEstrategico:
          "Estabilidade profissional impacta diretamente sua capacidade de assumir riscos em investimentos e o tamanho ideal da sua reserva de emergência. Instabilidade exige estratégias mais conservadoras.",
      };

    case 6: // Dívidas
      return {
        analiseParcial: gerarAnaliseDividas(respostaNum),
        insightEstrategico:
          "Dívidas são o maior obstáculo à construção de patrimônio. Cada real pago em juros é um real que deixa de trabalhar a seu favor através de investimentos compostos.",
      };

    case 7: // Organização financeira
      return {
        analiseParcial: gerarAnaliseOrganizacao(respostaLower),
        insightEstrategico:
          "Organização financeira é a base de qualquer estratégia bem-sucedida. Sem clareza sobre entradas e saídas, é impossível tomar decisões estratégicas consistentes.",
      };

    case 8: // Controle de gastos
      return {
        analiseParcial: gerarAnaliseControle(respostaLower),
        insightEstrategico:
          "O controle de gastos revela seu nível de consciência financeira. Quem não mede, não gerencia. Quem não gerencia, não evolui.",
      };

    case 9: // Capacidade de poupança
      return {
        analiseParcial: gerarAnalisePoupanca(respostaNum),
        insightEstrategico:
          "Sua capacidade de poupança determina a velocidade de construção do seu patrimônio. É o indicador mais direto da sua disciplina financeira e potencial de crescimento.",
      };

    case 10: // Investe regularmente
      return {
        analiseParcial: gerarAnaliseInvestimento(respostaLower),
        insightEstrategico:
          "Investir regularmente é o diferencial entre acumular patrimônio e apenas sobreviver financeiramente. A consistência supera timing e sorte no longo prazo.",
      };

    case 11: // Tipos de investimentos
      return {
        analiseParcial: gerarAnaliseTiposInvestimento(respostaLower),
        insightEstrategico:
          "A diversificação de ativos é essencial para equilibrar risco e retorno. Sua carteira atual reflete seu perfil de risco e nível de sofisticação financeira.",
      };

    case 12: // Conhecimento sobre investimentos
      return {
        analiseParcial: gerarAnaliseConhecimento(respostaLower),
        insightEstrategico:
          "Conhecimento financeiro é o ativo mais valioso. Investidores informados tomam decisões melhores, evitam armadilhas comuns e maximizam retornos ajustados ao risco.",
      };

    case 13: // Maior objetivo financeiro
      return {
        analiseParcial: gerarAnaliseObjetivo(respostaLower),
        insightEstrategico:
          "Objetivos claros são o GPS da jornada financeira. Sem destino definido, qualquer caminho serve - e nenhum leva à realização.",
      };

    case 14: // Apetite ao risco
      return {
        analiseParcial: gerarAnaliseRisco(respostaLower),
        insightEstrategico:
          "Seu perfil de risco deve alinhar-se com seus objetivos e horizonte temporal. Conservadorismo excessivo pode ser tão prejudicial quanto agressividade imprudente.",
      };

    case 15: // Perdas financeiras
      return {
        analiseParcial: gerarAnalisePerdas(respostaLower),
        insightEstrategico:
          "Experiências passadas moldam comportamentos futuros. Perdas podem gerar sabedoria ou trauma - a diferença está em como você as processa e aprende com elas.",
      };

    case 16: // Tempo para liberdade financeira
      return {
        analiseParcial: gerarAnaliseLiberdade(respostaNum),
        insightEstrategico:
          "O prazo para liberdade financeira determina a agressividade necessária em sua estratégia de acumulação e a taxa de poupança requerida.",
      };

    case 17: // Planejamento anual
      return {
        analiseParcial: gerarAnalisePlanejamento(respostaLower),
        insightEstrategico:
          "Planejamento financeiro estruturado aumenta em até 300% a probabilidade de atingir objetivos de longo prazo, segundo estudos comportamentais.",
      };

    case 18: // Revisão mensal
      return {
        analiseParcial: gerarAnaliseRevisao(respostaLower),
        insightEstrategico:
          "Revisões periódicas permitem ajustes de rota antes que pequenos desvios se tornem grandes problemas. É a diferença entre navegar e derivar.",
      };

    case 19: // Maior dificuldade
      return {
        analiseParcial: gerarAnaliseDificuldade(respostaLower),
        insightEstrategico:
          "Identificar seu ponto fraco é o primeiro passo para superá-lo. Autoconhecimento financeiro é tão importante quanto conhecimento técnico.",
      };

    case 20: // Sentimento sobre dinheiro
      return {
        analiseParcial: gerarAnaliseSentimento(respostaLower),
        insightEstrategico:
          "Sua relação emocional com dinheiro influencia todas as suas decisões financeiras. Crenças limitantes podem sabotar até as melhores estratégias.",
      };

    case 39: // Expectativa após diagnóstico
      return {
        analiseParcial: gerarAnaliseExpectativa(respostaLower),
        insightEstrategico:
          "Expectativas claras aumentam engajamento e satisfação. O diagnóstico completo transforma intenções vagas em planos de ação concretos e mensuráveis.",
      };

    default:
      return {
        analiseParcial:
          "Sua resposta foi registrada e será considerada na análise completa do seu perfil financeiro.",
        insightEstrategico:
          "Cada informação contribui para construir um panorama preciso da sua situação e identificar as melhores estratégias para seus objetivos.",
      };
  }
}

// Funções auxiliares de análise

function gerarAnaliseSituacao(resposta: string): string {
  if (
    resposta.includes("ruim") ||
    resposta.includes("difícil") ||
    resposta.includes("complicad")
  ) {
    return "Você demonstra consciência de que há desafios a enfrentar. Essa percepção crítica é o primeiro passo para transformação. Situações financeiras difíceis frequentemente precedem períodos de grande crescimento quando abordadas estrategicamente.";
  }
  if (
    resposta.includes("boa") ||
    resposta.includes("estável") ||
    resposta.includes("tranquil")
  ) {
    return "Você expressa conforto com sua situação atual, o que indica certo nível de controle. No entanto, conforto pode mascarar oportunidades de otimização e crescimento que passam despercebidas.";
  }
  if (resposta.includes("regular") || resposta.includes("média")) {
    return "Você reconhece estar em uma zona intermediária - nem crítica, nem ideal. Esse é frequentemente o estágio mais perigoso, pois a falta de urgência pode postergar decisões importantes.";
  }
  return "Sua percepção sobre sua situação financeira revela seu nível de consciência e maturidade. A forma como você se sente em relação ao dinheiro influencia diretamente suas decisões e resultados.";
}

function gerarAnaliseReserva(meses: number): string {
  if (isNaN(meses)) {
    return "Para uma análise precisa da sua segurança financeira, é importante quantificar sua reserva de emergência em meses de custo de vida. Esse é um dos indicadores mais críticos do seu diagnóstico.";
  }
  if (meses === 0) {
    return "Ausência de reserva de emergência coloca você em situação de vulnerabilidade extrema. Qualquer imprevisto pode desencadear endividamento e comprometer anos de planejamento. Essa é a prioridade número 1 absoluta.";
  }
  if (meses < 3) {
    return "Sua reserva está abaixo do mínimo recomendado. Você possui alguma proteção, mas ainda está exposto a riscos significativos. Imprevistos maiores podem forçar decisões financeiras prejudiciais.";
  }
  if (meses >= 3 && meses < 6) {
    return "Você atingiu o patamar mínimo de segurança, mas ainda há espaço para fortalecer sua proteção. Dependendo da sua estabilidade profissional, pode ser necessário expandir essa reserva.";
  }
  if (meses >= 6 && meses < 12) {
    return "Sua reserva está em nível saudável, demonstrando disciplina e planejamento. Isso proporciona tranquilidade para tomar decisões de investimento mais estratégicas sem pressão de curto prazo.";
  }
  return "Você construiu uma reserva robusta que oferece segurança excepcional. Isso permite assumir riscos calculados em investimentos e aproveitar oportunidades que surgem em momentos de crise.";
}

function gerarAnaliseRenda(resposta: string): string {
  if (
    resposta.includes("emprego") ||
    resposta.includes("clt") ||
    resposta.includes("assalariado")
  ) {
    return "Renda de emprego formal oferece previsibilidade, mas também concentra risco em uma única fonte. Sua estratégia deve considerar essa dependência e buscar diversificação progressiva.";
  }
  if (
    resposta.includes("negócio") ||
    resposta.includes("empresa") ||
    resposta.includes("empreend")
  ) {
    return "Renda empresarial oferece maior potencial de crescimento, mas também maior volatilidade. Isso exige reservas mais robustas e estratégias de proteção patrimonial específicas.";
  }
  if (
    resposta.includes("autônomo") ||
    resposta.includes("freelancer") ||
    resposta.includes("prestador")
  ) {
    return "Trabalho autônomo proporciona flexibilidade, mas também irregularidade. Seu planejamento deve acomodar variações de receita e priorizar construção de múltiplas fontes de renda.";
  }
  if (resposta.includes("investimento") || resposta.includes("passiv")) {
    return "Renda passiva de investimentos indica maturidade financeira avançada. Você já iniciou a transição de trocar tempo por dinheiro para fazer dinheiro trabalhar para você.";
  }
  return "A natureza da sua fonte de renda principal determina seu perfil de risco e as estratégias mais adequadas para construção de patrimônio e proteção financeira.";
}

function gerarAnaliseRendaExtra(resposta: string): string {
  if (resposta.includes("sim") || resposta.includes("tenho") || resposta.includes("possuo")) {
    return "Diversificação de fontes de renda demonstra visão estratégica e reduz significativamente sua vulnerabilidade financeira. Você está construindo resiliência no seu sistema de geração de renda.";
  }
  return "Dependência de uma única fonte de renda concentra risco. Desenvolver fontes adicionais, mesmo que pequenas inicialmente, é estratégia fundamental para segurança e aceleração patrimonial.";
}

function gerarAnaliseEstabilidade(resposta: string): string {
  if (
    resposta.includes("estável") ||
    resposta.includes("segur") ||
    resposta.includes("boa")
  ) {
    return "Estabilidade profissional proporciona base sólida para planejamento de longo prazo e permite assumir riscos calculados em investimentos. Aproveite esse momento para construir fundações sólidas.";
  }
  if (
    resposta.includes("instável") ||
    resposta.includes("incert") ||
    resposta.includes("preocup")
  ) {
    return "Instabilidade profissional exige estratégias mais conservadoras e reservas maiores. Seu foco deve estar em construir segurança antes de buscar crescimento agressivo.";
  }
  return "Sua percepção sobre estabilidade profissional influencia diretamente o tamanho ideal da sua reserva de emergência e sua capacidade de assumir riscos em investimentos.";
}

function gerarAnaliseDividas(valor: number): string {
  if (isNaN(valor)) {
    return "Quantificar suas dívidas com precisão é essencial para criar estratégia de eliminação eficiente. O valor total e os juros pagos determinam a urgência e a abordagem necessária.";
  }
  if (valor === 0) {
    return "Ausência de dívidas é uma vantagem competitiva significativa. Você pode direcionar 100% da sua capacidade de poupança para construção de patrimônio, acelerando resultados.";
  }
  if (valor > 0 && valor < 10000) {
    return "Você possui dívidas em nível gerenciável. Com estratégia adequada, é possível eliminá-las rapidamente e liberar fluxo de caixa para investimentos.";
  }
  if (valor >= 10000 && valor < 50000) {
    return "Suas dívidas representam um desafio significativo que está consumindo recursos que poderiam estar construindo patrimônio. Eliminação deve ser prioridade estratégica.";
  }
  return "O volume de dívidas indica situação que requer atenção urgente e estratégia estruturada de recuperação. Cada mês de atraso multiplica o problema exponencialmente.";
}

function gerarAnaliseOrganizacao(resposta: string): string {
  if (
    resposta.includes("organizado") ||
    resposta.includes("boa") ||
    resposta.includes("alta")
  ) {
    return "Organização financeira sólida é fundação para todas as estratégias avançadas. Você possui clareza sobre sua situação, o que permite decisões informadas e estratégicas.";
  }
  if (
    resposta.includes("desorganizado") ||
    resposta.includes("ruim") ||
    resposta.includes("baixa")
  ) {
    return "Falta de organização é o obstáculo mais comum ao progresso financeiro. Sem clareza sobre entradas e saídas, é impossível identificar vazamentos e oportunidades de otimização.";
  }
  return "Seu nível de organização financeira determina sua capacidade de tomar decisões estratégicas. Organização não é burocracia - é inteligência aplicada ao dinheiro.";
}

function gerarAnaliseControle(resposta: string): string {
  if (resposta.includes("sim") || resposta.includes("controlo") || resposta.includes("monitoro")) {
    return "Controle de gastos demonstra consciência financeira e disciplina. Você possui visibilidade sobre para onde seu dinheiro está indo, permitindo ajustes estratégicos.";
  }
  return "Ausência de controle de gastos é como dirigir vendado. Você pode estar indo na direção certa, mas não tem como saber. Implementar controle é transformador.";
}

function gerarAnalisePoupanca(valor: number): string {
  if (isNaN(valor)) {
    return "Quantificar sua capacidade de poupança mensal é fundamental para projetar velocidade de acumulação patrimonial e definir metas realistas de longo prazo.";
  }
  if (valor < 0) {
    return "Déficit mensal indica situação insustentável que está deteriorando seu patrimônio. Reverter esse quadro é urgente e requer mudanças estruturais em receitas ou despesas.";
  }
  if (valor === 0) {
    return "Ausência de poupança significa que você está apenas sobrevivendo financeiramente, sem construir futuro. Pequenos ajustes podem liberar recursos para iniciar acumulação.";
  }
  if (valor > 0 && valor < 500) {
    return "Você iniciou o hábito de poupar, o que é positivo. No entanto, o valor ainda é limitado para gerar impacto significativo. Aumentar essa capacidade deve ser prioridade.";
  }
  if (valor >= 500 && valor < 2000) {
    return "Sua capacidade de poupança está em nível intermediário. Com consistência e otimização, você pode acelerar significativamente a construção do seu patrimônio.";
  }
  return "Capacidade de poupança robusta demonstra disciplina excepcional e abre possibilidades de crescimento patrimonial acelerado através de investimentos estratégicos.";
}

function gerarAnaliseInvestimento(resposta: string): string {
  if (resposta.includes("sim") || resposta.includes("invisto") || resposta.includes("regularmente")) {
    return "Hábito de investir regularmente é o diferencial entre acumular patrimônio e apenas guardar dinheiro. Você compreende o poder dos juros compostos e está fazendo o dinheiro trabalhar para você.";
  }
  return "Ausência de investimentos regulares significa que você está perdendo o ativo mais valioso: tempo. Cada mês sem investir é uma oportunidade perdida de crescimento exponencial.";
}

function gerarAnaliseTiposInvestimento(resposta: string): string {
  if (resposta.includes("nenhum") || resposta.includes("nunca") || resposta.includes("não")) {
    return "Falta de experiência com investimentos indica oportunidade de aprendizado. Começar com ativos mais simples e seguros é o caminho natural para construir confiança e conhecimento.";
  }
  if (resposta.includes("poupança") || resposta.includes("cdb")) {
    return "Você iniciou sua jornada de investimentos com ativos conservadores. Esse é um começo seguro, mas há oportunidades de otimização e diversificação para melhorar retornos.";
  }
  if (resposta.includes("ações") || resposta.includes("fundos") || resposta.includes("renda variável")) {
    return "Exposição a renda variável demonstra disposição para assumir riscos calculados em busca de retornos superiores. Isso indica maturidade financeira e visão de longo prazo.";
  }
  return "Sua experiência com diferentes tipos de ativos reflete seu perfil de risco e nível de sofisticação. Diversificação adequada é chave para otimizar retorno ajustado ao risco.";
}

function gerarAnaliseConhecimento(resposta: string): string {
  if (
    resposta.includes("baixo") ||
    resposta.includes("pouco") ||
    resposta.includes("iniciante")
  ) {
    return "Reconhecer limitações no conhecimento é sinal de maturidade. Investir em educação financeira antes de investir dinheiro evita erros custosos e acelera resultados.";
  }
  if (
    resposta.includes("médio") ||
    resposta.includes("razoável") ||
    resposta.includes("intermediário")
  ) {
    return "Conhecimento intermediário permite navegar opções básicas com segurança. Aprofundar conhecimento abrirá oportunidades de otimização e estratégias mais sofisticadas.";
  }
  if (
    resposta.includes("alto") ||
    resposta.includes("avançado") ||
    resposta.includes("expert")
  ) {
    return "Conhecimento avançado é vantagem competitiva significativa. Você pode tomar decisões mais informadas e aproveitar oportunidades que passam despercebidas pela maioria.";
  }
  return "Seu nível de conhecimento sobre investimentos determina sua capacidade de tomar decisões estratégicas e evitar armadilhas comuns do mercado financeiro.";
}

function gerarAnaliseObjetivo(resposta: string): string {
  if (
    resposta.includes("aposentadoria") ||
    resposta.includes("independência") ||
    resposta.includes("liberdade")
  ) {
    return "Foco em independência financeira demonstra visão de longo prazo e maturidade. Esse é o objetivo que alinha todas as decisões financeiras em direção à verdadeira liberdade.";
  }
  if (resposta.includes("casa") || resposta.includes("imóvel") || resposta.includes("própria")) {
    return "Aquisição de imóvel é objetivo comum e válido. No entanto, é importante avaliar se comprar é realmente a melhor estratégia ou se alugar e investir a diferença geraria mais patrimônio.";
  }
  if (resposta.includes("dívida") || resposta.includes("quitar") || resposta.includes("pagar")) {
    return "Priorizar eliminação de dívidas é estratégia inteligente. Juros de dívidas geralmente superam retornos de investimentos, tornando quitação o 'investimento' mais rentável disponível.";
  }
  return "Clareza sobre seu maior objetivo financeiro é essencial para priorizar decisões e alocar recursos de forma estratégica. Objetivos vagos geram resultados vagos.";
}

function gerarAnaliseRisco(resposta: string): string {
  if (
    resposta.includes("conservador") ||
    resposta.includes("baixo") ||
    resposta.includes("segurança")
  ) {
    return "Perfil conservador prioriza preservação de capital sobre crescimento. Isso é adequado para objetivos de curto prazo, mas pode limitar acumulação de longo prazo.";
  }
  if (
    resposta.includes("moderado") ||
    resposta.includes("equilibrado") ||
    resposta.includes("médio")
  ) {
    return "Perfil moderado busca equilíbrio entre segurança e crescimento. Essa abordagem permite diversificação estratégica entre ativos conservadores e agressivos.";
  }
  if (
    resposta.includes("agressivo") ||
    resposta.includes("alto") ||
    resposta.includes("arrojado")
  ) {
    return "Perfil agressivo busca maximizar retornos aceitando volatilidade. Isso é adequado para horizontes longos e quando há reservas sólidas para absorver oscilações.";
  }
  return "Seu apetite ao risco deve alinhar-se com seus objetivos, horizonte temporal e situação financeira. Desalinhamento entre perfil e estratégia gera ansiedade e decisões ruins.";
}

function gerarAnalisePerdas(resposta: string): string {
  if (resposta.includes("sim") || resposta.includes("já") || resposta.includes("tive")) {
    return "Experiência com perdas pode gerar sabedoria ou trauma. A diferença está em como você processou a experiência - aprendizado leva a decisões melhores, trauma leva a paralisia.";
  }
  return "Ausência de perdas significativas pode indicar conservadorismo excessivo ou sorte. Importante desenvolver resiliência emocional para lidar com volatilidade inevitável dos mercados.";
}

function gerarAnaliseLiberdade(anos: number): string {
  if (isNaN(anos)) {
    return "Definir prazo específico para liberdade financeira transforma sonho vago em objetivo mensurável. Isso permite calcular exatamente quanto você precisa poupar e investir mensalmente.";
  }
  if (anos <= 5) {
    return "Meta de liberdade financeira em 5 anos ou menos é extremamente agressiva e exige taxa de poupança muito alta ou retornos excepcionais. Importante avaliar realismo do prazo.";
  }
  if (anos > 5 && anos <= 15) {
    return "Horizonte de 5-15 anos é ambicioso mas alcançável com disciplina e estratégia adequada. Isso exige taxa de poupança significativa e alocação estratégica de ativos.";
  }
  if (anos > 15 && anos <= 30) {
    return "Prazo de 15-30 anos permite abordagem mais equilibrada, com menor pressão sobre taxa de poupança. Tempo é seu maior aliado através do poder dos juros compostos.";
  }
  return "Prazo muito longo pode indicar falta de urgência ou expectativas muito conservadoras. Importante equilibrar realismo com ambição para manter motivação.";
}

function gerarAnalisePlanejamento(resposta: string): string {
  if (resposta.includes("sim") || resposta.includes("tenho") || resposta.includes("faço")) {
    return "Planejamento financeiro estruturado aumenta dramaticamente suas chances de sucesso. Você está entre a minoria que trata finanças com seriedade e método.";
  }
  return "Ausência de planejamento formal é como navegar sem mapa. Você pode eventualmente chegar a algum lugar, mas provavelmente não será o destino desejado no tempo ideal.";
}

function gerarAnaliseRevisao(resposta: string): string {
  if (resposta.includes("sim") || resposta.includes("reviso") || resposta.includes("mensalmente")) {
    return "Revisões mensais permitem ajustes de rota antes que pequenos desvios se tornem grandes problemas. Você mantém controle ativo sobre sua trajetória financeira.";
  }
  return "Falta de revisões periódicas significa que você está navegando no piloto automático. Pequenos desvios acumulam-se e podem levar a destinos muito diferentes do planejado.";
}

function gerarAnaliseDificuldade(resposta: string): string {
  if (
    resposta.includes("disciplina") ||
    resposta.includes("controle") ||
    resposta.includes("gastar")
  ) {
    return "Dificuldade com disciplina e controle de gastos é extremamente comum. Reconhecer isso é o primeiro passo. Sistemas e automação podem compensar limitações de força de vontade.";
  }
  if (
    resposta.includes("conhecimento") ||
    resposta.includes("entender") ||
    resposta.includes("aprender")
  ) {
    return "Falta de conhecimento é obstáculo temporário e solucionável. Investir tempo em educação financeira gera retornos exponenciais em todas as suas decisões futuras.";
  }
  return "Identificar seu maior desafio financeiro é essencial para desenvolver estratégias específicas de superação. Autoconhecimento é tão importante quanto conhecimento técnico.";
}

function gerarAnaliseSentimento(resposta: string): string {
  if (
    resposta.includes("ansiedade") ||
    resposta.includes("medo") ||
    resposta.includes("preocupação")
  ) {
    return "Sentimentos negativos em relação ao dinheiro geralmente indicam falta de controle ou clareza. Estruturar finanças tende a reduzir ansiedade significativamente.";
  }
  if (
    resposta.includes("tranquil") ||
    resposta.includes("segur") ||
    resposta.includes("confiança")
  ) {
    return "Relação tranquila com dinheiro indica controle e clareza. Isso permite decisões mais racionais e menos influenciadas por emoções de curto prazo.";
  }
  return "Sua relação emocional com dinheiro influencia profundamente suas decisões. Crenças e emoções podem sabotar até as melhores estratégias técnicas.";
}

function gerarAnaliseExpectativa(resposta: string): string {
  if (
    resposta.includes("clareza") ||
    resposta.includes("direção") ||
    resposta.includes("caminho")
  ) {
    return "Buscar clareza e direção demonstra maturidade. Diagnóstico completo transforma confusão em plano de ação concreto e mensurável.";
  }
  if (
    resposta.includes("resultado") ||
    resposta.includes("mudança") ||
    resposta.includes("transformação")
  ) {
    return "Expectativa de resultados concretos é saudável. Diagnóstico é primeiro passo - execução consistente do plano é o que gera transformação real.";
  }
  return "Suas expectativas moldam seu engajamento. Diagnóstico completo oferece mapa detalhado - cabe a você percorrer o caminho com disciplina e consistência.";
}
