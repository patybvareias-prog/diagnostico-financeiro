export interface Pergunta {
  id: number;
  pergunta: string;
  tipo: "aberto" | "numerico" | "sim-nao" | "multipla";
  categoria: string;
  critico?: boolean;
}

export const perguntas: Pergunta[] = [
  // Geral/Situação Atual
  {
    id: 1,
    pergunta: "Como você se sente em relação à sua situação financeira hoje?",
    tipo: "aberto",
    categoria: "Situação Atual",
  },
  {
    id: 2,
    pergunta: "Sua Reserva de Emergência cobre quantos meses do seu custo de vida?",
    tipo: "numerico",
    categoria: "Situação Atual",
    critico: true,
  },
  {
    id: 3,
    pergunta: "Qual é a sua principal fonte de renda?",
    tipo: "aberto",
    categoria: "Situação Atual",
  },
  {
    id: 4,
    pergunta: "Você possui outras fontes de renda, além da principal?",
    tipo: "sim-nao",
    categoria: "Situação Atual",
  },
  {
    id: 5,
    pergunta: "Como você avalia sua estabilidade profissional (emprego/negócio)?",
    tipo: "aberto",
    categoria: "Situação Atual",
  },

  // Dívidas e Custos
  {
    id: 6,
    pergunta: "Qual é o valor total aproximado das suas dívidas (sem incluir financiamento imobiliário)?",
    tipo: "numerico",
    categoria: "Dívidas e Custos",
    critico: true,
  },
  {
    id: 7,
    pergunta: "Qual é o seu nível atual de organização financeira?",
    tipo: "aberto",
    categoria: "Dívidas e Custos",
  },
  {
    id: 8,
    pergunta: "Você monitora/controla seus gastos mensais?",
    tipo: "sim-nao",
    categoria: "Dívidas e Custos",
  },
  {
    id: 9,
    pergunta: "Qual valor (aproximado) você consegue economizar/investir consistentemente por mês?",
    tipo: "numerico",
    categoria: "Dívidas e Custos",
    critico: true,
  },
  {
    id: 32,
    pergunta: "Qual é o valor estimado do seu custo de vida mensal (aprox.)?",
    tipo: "numerico",
    categoria: "Dívidas e Custos",
    critico: true,
  },
  {
    id: 30,
    pergunta: "Com que frequência você faz compras por impulso?",
    tipo: "aberto",
    categoria: "Dívidas e Custos",
  },
  {
    id: 31,
    pergunta: "Seu padrão de vida atual é sustentável a longo prazo?",
    tipo: "aberto",
    categoria: "Dívidas e Custos",
  },

  // Investimentos e Conhecimento
  {
    id: 10,
    pergunta: "Você investe dinheiro regularmente?",
    tipo: "sim-nao",
    categoria: "Investimentos",
  },
  {
    id: 11,
    pergunta: "Em quais tipos de ativos você já investiu?",
    tipo: "aberto",
    categoria: "Investimentos",
  },
  {
    id: 12,
    pergunta: "Como você avalia seu conhecimento sobre investimentos?",
    tipo: "aberto",
    categoria: "Investimentos",
  },
  {
    id: 14,
    pergunta: "Como você definiria seu apetite/tolerância a riscos em investimentos?",
    tipo: "aberto",
    categoria: "Investimentos",
  },
  {
    id: 15,
    pergunta: "Você já teve perdas financeiras que mudaram suas decisões?",
    tipo: "sim-nao",
    categoria: "Investimentos",
  },
  {
    id: 23,
    pergunta: "Você investe com foco em qual prazo (curto, médio ou longo)?",
    tipo: "multipla",
    categoria: "Investimentos",
  },
  {
    id: 24,
    pergunta: "Você possui patrimônio (imóveis, veículos, investimentos)?",
    tipo: "sim-nao",
    categoria: "Investimentos",
  },
  {
    id: 27,
    pergunta: "Você já buscou estudar finanças pessoais de forma estruturada?",
    tipo: "sim-nao",
    categoria: "Investimentos",
  },

  // Metas e Planejamento
  {
    id: 13,
    pergunta: "Qual é o seu maior objetivo financeiro neste momento?",
    tipo: "aberto",
    categoria: "Metas e Planejamento",
  },
  {
    id: 16,
    pergunta: "Em quantos anos você projeta alcançar a Liberdade Financeira?",
    tipo: "numerico",
    categoria: "Metas e Planejamento",
  },
  {
    id: 17,
    pergunta: "Você tem um planejamento financeiro anual formalizado?",
    tipo: "sim-nao",
    categoria: "Metas e Planejamento",
  },
  {
    id: 18,
    pergunta: "Você revisa suas finanças (orçamento/metas) ao menos uma vez por mês?",
    tipo: "sim-nao",
    categoria: "Metas e Planejamento",
  },
  {
    id: 21,
    pergunta: "Você estabeleceu metas financeiras claras para o próximo ano?",
    tipo: "sim-nao",
    categoria: "Metas e Planejamento",
  },
  {
    id: 22,
    pergunta: "Você sabe exatamente quanto precisa acumular para atingir seus objetivos?",
    tipo: "sim-nao",
    categoria: "Metas e Planejamento",
  },
  {
    id: 35,
    pergunta: "Como você imagina sua vida (financeira e pessoal) daqui a 10 anos?",
    tipo: "aberto",
    categoria: "Metas e Planejamento",
  },
  {
    id: 37,
    pergunta: "Qual é a sua prioridade financeira nº 1 hoje?",
    tipo: "aberto",
    categoria: "Metas e Planejamento",
  },

  // Comportamento e Apoio
  {
    id: 19,
    pergunta: 'Qual é a sua maior dificuldade (ou "calcanhar de Aquiles") na vida financeira?',
    tipo: "aberto",
    categoria: "Comportamento",
  },
  {
    id: 20,
    pergunta: "Qual sentimento o dinheiro lhe desperta hoje?",
    tipo: "aberto",
    categoria: "Comportamento",
  },
  {
    id: 25,
    pergunta: "Você sente que gasta muito com itens supérfluos?",
    tipo: "sim-nao",
    categoria: "Comportamento",
  },
  {
    id: 26,
    pergunta: "Como você avalia seu nível de disciplina financeira?",
    tipo: "aberto",
    categoria: "Comportamento",
  },
  {
    id: 28,
    pergunta: "Existe alguém que influencia suas decisões financeiras (parceiro, família, mentor)?",
    tipo: "aberto",
    categoria: "Comportamento",
  },
  {
    id: 29,
    pergunta: "Você já procurou ajuda profissional (consultor, planejador) para suas finanças?",
    tipo: "sim-nao",
    categoria: "Comportamento",
  },
  {
    id: 33,
    pergunta: "Você se considera mais planejador(a) ou mais espontâneo(a) com dinheiro?",
    tipo: "multipla",
    categoria: "Comportamento",
  },
  {
    id: 34,
    pergunta: "Qual você considera ter sido seu maior erro financeiro até hoje?",
    tipo: "aberto",
    categoria: "Comportamento",
  },
  {
    id: 36,
    pergunta: "O que você sente que mais impede você de conquistar seus objetivos financeiros?",
    tipo: "aberto",
    categoria: "Comportamento",
  },

  // Fechamento/Motivação
  {
    id: 38,
    pergunta: "O que motivou você a buscar este diagnóstico financeiro neste momento?",
    tipo: "aberto",
    categoria: "Motivação",
  },
  {
    id: 39,
    pergunta: "O que você espera ter (conquistar) após ter o seu diagnóstico financeiro completo?",
    tipo: "aberto",
    categoria: "Motivação",
  },
];
