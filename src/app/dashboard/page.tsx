"use client";

import { useState, useEffect, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  TrendingUp,
  Target,
  Calculator,
  Clock,
  Zap,
  DollarSign,
  PiggyBank,
  Calendar,
  ArrowUpCircle,
  Sparkles,
  BarChart3,
  BookOpen,
  Lightbulb,
  TrendingDown,
  Award,
  History,
  Settings,
  Plus,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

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
  status: "crítico" | "atenção" | "bom" | "excelente";
  statusTexto: string;
}

interface DadosGrafico {
  ano: number;
  totalAportes: number;
  jurosCompostos: number;
  patrimonioTotal: number;
}

interface Cenario {
  nome: string;
  aporteMensal: number;
  aporteExtra: number;
  cor: string;
}

interface Meta {
  id: string;
  titulo: string;
  valorAlvo: number;
  valorAtual: number;
  prazo: string;
  concluida: boolean;
}

interface Transacao {
  id: string;
  data: string;
  tipo: "aporte" | "extra" | "ajuste";
  valor: number;
  descricao: string;
}

export default function Dashboard() {
  const [dadosFinanceiros, setDadosFinanceiros] = useState<DadosFinanceiros>({
    custoVidaMensal: 0,
    reservaEmergencia: 0,
    dividas: 0,
    investimentoMensal: 0,
  });

  const [aporteExtra, setAporteExtra] = useState<number>(0);
  const [novoAporteMensal, setNovoAporteMensal] = useState<number>(0);
  const [anosDesejados, setAnosDesejados] = useState<number>(0);
  const [projecao, setProjecao] = useState<ProjecaoRendaPassiva | null>(null);
  const [projecaoComExtra, setProjecaoComExtra] = useState<ProjecaoRendaPassiva | null>(null);
  const [aporteNecessario, setAporteNecessario] = useState<number>(0);

  // Estados para novas funcionalidades
  const [cenarios, setCenarios] = useState<Cenario[]>([
    { nome: "Conservador", aporteMensal: 500, aporteExtra: 0, cor: "#3b82f6" },
    { nome: "Moderado", aporteMensal: 1000, aporteExtra: 5000, cor: "#10b981" },
    { nome: "Agressivo", aporteMensal: 2000, aporteExtra: 10000, cor: "#f59e0b" },
  ]);

  const [metas, setMetas] = useState<Meta[]>([
    {
      id: "1",
      titulo: "Reserva de Emergência",
      valorAlvo: 30000,
      valorAtual: 15000,
      prazo: "12 meses",
      concluida: false,
    },
    {
      id: "2",
      titulo: "Viagem dos Sonhos",
      valorAlvo: 20000,
      valorAtual: 5000,
      prazo: "24 meses",
      concluida: false,
    },
  ]);

  const [transacoes, setTransacoes] = useState<Transacao[]>([
    {
      id: "1",
      data: new Date().toISOString().split("T")[0],
      tipo: "aporte",
      valor: 1000,
      descricao: "Aporte mensal inicial",
    },
  ]);

  const [novaMeta, setNovaMeta] = useState({
    titulo: "",
    valorAlvo: 0,
    valorAtual: 0,
    prazo: "",
  });

  // Carregar dados salvos
  useEffect(() => {
    const savedDados = localStorage.getItem("diagnostico_dados");
    if (savedDados) {
      const dados = JSON.parse(savedDados);
      setDadosFinanceiros(dados);
      setNovoAporteMensal(dados.investimentoMensal);
      calcularProjecao(dados);
    }

    // Carregar metas salvas
    const savedMetas = localStorage.getItem("metas_financeiras");
    if (savedMetas) {
      setMetas(JSON.parse(savedMetas));
    }

    // Carregar transações salvas
    const savedTransacoes = localStorage.getItem("transacoes_financeiras");
    if (savedTransacoes) {
      setTransacoes(JSON.parse(savedTransacoes));
    }
  }, []);

  // Salvar metas quando mudarem
  useEffect(() => {
    localStorage.setItem("metas_financeiras", JSON.stringify(metas));
  }, [metas]);

  // Salvar transações quando mudarem
  useEffect(() => {
    localStorage.setItem("transacoes_financeiras", JSON.stringify(transacoes));
  }, [transacoes]);

  // Função para calcular dados do gráfico com 1% ao mês
  const calcularDadosGrafico = (
    investimentoMensal: number,
    capitalInicial: number = 0,
    anos: number = 30
  ): DadosGrafico[] => {
    const taxaMensal = 0.01; // 1% ao mês
    const dados: DadosGrafico[] = [];
    
    let capitalAtual = capitalInicial;
    let totalAportado = capitalInicial;
    
    // Adicionar ponto inicial
    dados.push({
      ano: 0,
      totalAportes: capitalInicial,
      jurosCompostos: 0,
      patrimonioTotal: capitalInicial,
    });

    // Calcular para cada ano
    for (let ano = 1; ano <= anos; ano++) {
      // Simular 12 meses
      for (let mes = 1; mes <= 12; mes++) {
        // Aplicar juros sobre o capital atual
        capitalAtual = capitalAtual * (1 + taxaMensal);
        // Adicionar aporte mensal
        capitalAtual += investimentoMensal;
        totalAportado += investimentoMensal;
      }

      const juros = capitalAtual - totalAportado;

      dados.push({
        ano,
        totalAportes: Math.round(totalAportado),
        jurosCompostos: Math.round(juros),
        patrimonioTotal: Math.round(capitalAtual),
      });
    }

    return dados;
  };

  // Calcular dados do gráfico principal
  const dadosGrafico = useMemo(() => {
    if (dadosFinanceiros.investimentoMensal > 0) {
      return calcularDadosGrafico(dadosFinanceiros.investimentoMensal, aporteExtra, 30);
    }
    return [];
  }, [dadosFinanceiros.investimentoMensal, aporteExtra]);

  // Calcular comparação de cenários
  const dadosComparacao = useMemo(() => {
    return cenarios.map((cenario) => {
      const dados = calcularDadosGrafico(cenario.aporteMensal, cenario.aporteExtra, 30);
      return {
        nome: cenario.nome,
        patrimonio10anos: dados[10]?.patrimonioTotal || 0,
        patrimonio20anos: dados[20]?.patrimonioTotal || 0,
        patrimonio30anos: dados[30]?.patrimonioTotal || 0,
        cor: cenario.cor,
      };
    });
  }, [cenarios]);

  // Função de cálculo de renda passiva com 1% ao mês
  const calcularProjecao = (dados: DadosFinanceiros, aporteExtraValor: number = 0) => {
    const { custoVidaMensal, investimentoMensal } = dados;

    // Taxa de retorno: 1% ao mês
    const taxaRetornoMensal = 0.01;

    // Capital necessário para gerar renda passiva (usando regra dos 4%)
    const capitalNecessario = custoVidaMensal * 300; // 25 anos de despesas

    // Renda mensal passiva que o capital geraria
    const rendaMensalPassiva = capitalNecessario * taxaRetornoMensal;

    // Calcular tempo para atingir o capital necessário
    let tempoParaLiberdade = 0;
    if (investimentoMensal > 0) {
      // Considerar aporte extra como capital inicial
      const capitalInicial = aporteExtraValor;

      // Simulação mês a mês com 1% ao mês
      let capitalAtual = capitalInicial;
      let meses = 0;
      while (capitalAtual < capitalNecessario && meses < 1200) {
        // máx 100 anos
        capitalAtual = capitalAtual * (1 + taxaRetornoMensal) + investimentoMensal;
        meses++;
      }
      tempoParaLiberdade = Math.ceil(meses / 12);
    } else {
      tempoParaLiberdade = 999;
    }

    // Determinar status
    let status: "crítico" | "atenção" | "bom" | "excelente";
    let statusTexto: string;

    if (tempoParaLiberdade > 40) {
      status = "crítico";
      statusTexto = "Ajustes Urgentes Necessários";
    } else if (tempoParaLiberdade > 25) {
      status = "atenção";
      statusTexto = "Pode Melhorar";
    } else if (tempoParaLiberdade > 15) {
      status = "bom";
      statusTexto = "Bom Caminho";
    } else {
      status = "excelente";
      statusTexto = "Ritmo Excelente!";
    }

    return {
      tempoParaLiberdade: tempoParaLiberdade > 100 ? 100 : tempoParaLiberdade,
      capitalNecessario,
      rendaMensalPassiva,
      status,
      statusTexto,
    };
  };

  // Calcular aporte necessário para atingir meta em X anos com 1% ao mês
  const calcularAporteNecessario = (anos: number) => {
    const { custoVidaMensal } = dadosFinanceiros;
    const taxaRetornoMensal = 0.01; // 1% ao mês
    const capitalNecessario = custoVidaMensal * 300;
    const meses = anos * 12;

    // Fórmula: PMT = (FV × r) / [((1 + r)^n - 1)]
    const aporteNecessario =
      (capitalNecessario * taxaRetornoMensal) /
      (Math.pow(1 + taxaRetornoMensal, meses) - 1);

    return Math.ceil(aporteNecessario);
  };

  // Atualizar projeção quando aporte extra mudar
  useEffect(() => {
    if (dadosFinanceiros.custoVidaMensal > 0) {
      const projecaoAtual = calcularProjecao(dadosFinanceiros);
      setProjecao(projecaoAtual);

      if (aporteExtra > 0) {
        const projecaoNova = calcularProjecao(dadosFinanceiros, aporteExtra);
        setProjecaoComExtra(projecaoNova);
      } else {
        setProjecaoComExtra(null);
      }
    }
  }, [aporteExtra, dadosFinanceiros]);

  // Atualizar aporte necessário quando anos desejados mudar
  useEffect(() => {
    if (anosDesejados > 0 && dadosFinanceiros.custoVidaMensal > 0) {
      const aporte = calcularAporteNecessario(anosDesejados);
      setAporteNecessario(aporte);
    }
  }, [anosDesejados, dadosFinanceiros]);

  // Atualizar aporte mensal
  const handleAtualizarAporte = () => {
    const novosDados = {
      ...dadosFinanceiros,
      investimentoMensal: novoAporteMensal,
    };
    setDadosFinanceiros(novosDados);
    localStorage.setItem("diagnostico_dados", JSON.stringify(novosDados));
    calcularProjecao(novosDados);

    // Adicionar transação
    const novaTransacao: Transacao = {
      id: Date.now().toString(),
      data: new Date().toISOString().split("T")[0],
      tipo: "ajuste",
      valor: novoAporteMensal,
      descricao: `Aporte mensal ajustado para R$ ${novoAporteMensal.toLocaleString("pt-BR")}`,
    };
    setTransacoes([novaTransacao, ...transacoes]);
  };

  // Adicionar nova meta
  const handleAdicionarMeta = () => {
    if (novaMeta.titulo && novaMeta.valorAlvo > 0) {
      const meta: Meta = {
        id: Date.now().toString(),
        ...novaMeta,
        concluida: false,
      };
      setMetas([...metas, meta]);
      setNovaMeta({ titulo: "", valorAlvo: 0, valorAtual: 0, prazo: "" });
    }
  };

  // Remover meta
  const handleRemoverMeta = (id: string) => {
    setMetas(metas.filter((m) => m.id !== id));
  };

  // Marcar meta como concluída
  const handleConcluirMeta = (id: string) => {
    setMetas(
      metas.map((m) => (m.id === id ? { ...m, concluida: !m.concluida } : m))
    );
  };

  // Adicionar aporte extra
  const handleAdicionarAporteExtra = () => {
    if (aporteExtra > 0) {
      const novaTransacao: Transacao = {
        id: Date.now().toString(),
        data: new Date().toISOString().split("T")[0],
        tipo: "extra",
        valor: aporteExtra,
        descricao: `Aporte extra de R$ ${aporteExtra.toLocaleString("pt-BR")}`,
      };
      setTransacoes([novaTransacao, ...transacoes]);
    }
  };

  if (!projecao) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-950 dark:to-blue-950">
        <Card className="max-w-md w-full p-8 text-center">
          <Sparkles className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            Carregando RendaViva...
          </h2>
          <p className="text-slate-600 dark:text-slate-400">
            Complete o diagnóstico primeiro para acessar o dashboard.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-950 dark:to-blue-950 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-slate-100">
            RendaViva - Dashboard Financeiro
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Gerencie sua jornada para a liberdade financeira
          </p>
        </div>

        {/* Tabs de Navegação */}
        <Tabs defaultValue="visao-geral" className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 gap-2 bg-white/50 dark:bg-slate-900/50 p-2">
            <TabsTrigger value="visao-geral" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">Visão Geral</span>
            </TabsTrigger>
            <TabsTrigger value="projecoes" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              <span className="hidden sm:inline">Projeções</span>
            </TabsTrigger>
            <TabsTrigger value="metas" className="flex items-center gap-2">
              <Target className="w-4 h-4" />
              <span className="hidden sm:inline">Metas</span>
            </TabsTrigger>
            <TabsTrigger value="historico" className="flex items-center gap-2">
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">Histórico</span>
            </TabsTrigger>
            <TabsTrigger value="educacao" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline">Educação</span>
            </TabsTrigger>
          </TabsList>

          {/* TAB: VISÃO GERAL */}
          <TabsContent value="visao-geral" className="space-y-6 mt-6">
            {/* Cards de Resumo Financeiro */}
            <div className="grid md:grid-cols-4 gap-4">
              <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 border-2 border-blue-200 dark:border-blue-800">
                <div className="flex items-center gap-3 mb-2">
                  <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                    Tempo Estimado
                  </h3>
                </div>
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {projecao.tempoParaLiberdade} anos
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Para liberdade financeira
                </p>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50 border-2 border-emerald-200 dark:border-emerald-800">
                <div className="flex items-center gap-3 mb-2">
                  <Target className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                    Capital Necessário
                  </h3>
                </div>
                <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                  R$ {(projecao.capitalNecessario / 1000).toFixed(0)}k
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Meta de patrimônio
                </p>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/50 dark:to-pink-950/50 border-2 border-purple-200 dark:border-purple-800">
                <div className="flex items-center gap-3 mb-2">
                  <Calculator className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                    Aporte Mensal
                  </h3>
                </div>
                <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                  R$ {dadosFinanceiros.investimentoMensal.toLocaleString("pt-BR")}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Investimento atual
                </p>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/50 dark:to-amber-950/50 border-2 border-orange-200 dark:border-orange-800">
                <div className="flex items-center gap-3 mb-2">
                  <Award className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                    Status
                  </h3>
                </div>
                <p className={`text-2xl font-bold ${
                  projecao.status === "crítico"
                    ? "text-red-600 dark:text-red-400"
                    : projecao.status === "atenção"
                    ? "text-orange-600 dark:text-orange-400"
                    : projecao.status === "bom"
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-emerald-600 dark:text-emerald-400"
                }`}>
                  {projecao.statusTexto}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Sua situação atual
                </p>
              </Card>
            </div>

            {/* GRÁFICO DE PROJEÇÃO DE RENDIMENTOS */}
            {dadosGrafico.length > 0 && (
              <Card className="p-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                      Projeção de Rendimentos (1% ao mês)
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Veja como seu dinheiro trabalha ao longo dos anos
                    </p>
                  </div>
                </div>

                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={dadosGrafico}
                      margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorAportes" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1} />
                        </linearGradient>
                        <linearGradient id="colorJuros" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0.1} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
                      <XAxis
                        dataKey="ano"
                        label={{ value: "Anos", position: "insideBottom", offset: -5 }}
                        className="text-slate-600 dark:text-slate-400"
                      />
                      <YAxis
                        tickFormatter={(value) => `R$ ${(value / 1000).toFixed(0)}k`}
                        className="text-slate-600 dark:text-slate-400"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(255, 255, 255, 0.95)",
                          border: "1px solid #e2e8f0",
                          borderRadius: "8px",
                        }}
                        formatter={(value: number) => `R$ ${value.toLocaleString("pt-BR")}`}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="totalAportes"
                        stackId="1"
                        stroke="#3b82f6"
                        fill="url(#colorAportes)"
                        name="Total de Aportes"
                      />
                      <Area
                        type="monotone"
                        dataKey="jurosCompostos"
                        stackId="1"
                        stroke="#10b981"
                        fill="url(#colorJuros)"
                        name="Juros Compostos"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-6 grid md:grid-cols-3 gap-4">
                  <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Total de Aportes (30 anos)
                      </p>
                    </div>
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      R$ {dadosGrafico[30]?.totalAportes.toLocaleString("pt-BR")}
                    </p>
                  </div>

                  <div className="bg-emerald-50 dark:bg-emerald-950/30 rounded-lg p-4 border border-emerald-200 dark:border-emerald-800">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Juros Compostos (30 anos)
                      </p>
                    </div>
                    <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                      R$ {dadosGrafico[30]?.jurosCompostos.toLocaleString("pt-BR")}
                    </p>
                  </div>

                  <div className="bg-purple-50 dark:bg-purple-950/30 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Patrimônio Total (30 anos)
                      </p>
                    </div>
                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                      R$ {dadosGrafico[30]?.patrimonioTotal.toLocaleString("pt-BR")}
                    </p>
                  </div>
                </div>

                <div className="mt-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 rounded-lg p-4 border border-indigo-200 dark:border-indigo-800">
                  <p className="text-sm text-slate-700 dark:text-slate-300 text-center">
                    💡 <span className="font-semibold">Poder dos Juros Compostos:</span> Em 30 anos, os juros representam{" "}
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {dadosGrafico[30] && ((dadosGrafico[30].jurosCompostos / dadosGrafico[30].patrimonioTotal) * 100).toFixed(1)}%
                    </span>{" "}
                    do seu patrimônio total!
                  </p>
                </div>
              </Card>
            )}

            {/* Resumo Financeiro Detalhado */}
            <Card className="p-6 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900">
              <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Resumo Financeiro Completo
              </h3>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div className="flex justify-between items-center p-3 bg-white dark:bg-slate-800 rounded-lg">
                  <span className="text-slate-600 dark:text-slate-400">
                    Custo de Vida Mensal:
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    R$ {dadosFinanceiros.custoVidaMensal.toLocaleString("pt-BR")}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white dark:bg-slate-800 rounded-lg">
                  <span className="text-slate-600 dark:text-slate-400">
                    Reserva de Emergência:
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {dadosFinanceiros.reservaEmergencia} meses
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white dark:bg-slate-800 rounded-lg">
                  <span className="text-slate-600 dark:text-slate-400">Dívidas Totais:</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    R$ {dadosFinanceiros.dividas.toLocaleString("pt-BR")}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white dark:bg-slate-800 rounded-lg">
                  <span className="text-slate-600 dark:text-slate-400">
                    Renda Passiva Necessária:
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    R$ {projecao.rendaMensalPassiva.toLocaleString("pt-BR")}/mês
                  </span>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* TAB: PROJEÇÕES E CENÁRIOS */}
          <TabsContent value="projecoes" className="space-y-6 mt-6">
            {/* Comparação de Cenários */}
            <Card className="p-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    Comparação de Cenários
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Compare diferentes estratégias de investimento
                  </p>
                </div>
              </div>

              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dadosComparacao}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
                    <XAxis dataKey="nome" className="text-slate-600 dark:text-slate-400" />
                    <YAxis
                      tickFormatter={(value) => `R$ ${(value / 1000).toFixed(0)}k`}
                      className="text-slate-600 dark:text-slate-400"
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "rgba(255, 255, 255, 0.95)",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                      }}
                      formatter={(value: number) => `R$ ${value.toLocaleString("pt-BR")}`}
                    />
                    <Legend />
                    <Bar dataKey="patrimonio10anos" fill="#3b82f6" name="10 anos" />
                    <Bar dataKey="patrimonio20anos" fill="#10b981" name="20 anos" />
                    <Bar dataKey="patrimonio30anos" fill="#f59e0b" name="30 anos" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-6 grid md:grid-cols-3 gap-4">
                {cenarios.map((cenario, index) => (
                  <div
                    key={index}
                    className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-lg p-4 border-2"
                    style={{ borderColor: cenario.cor }}
                  >
                    <h4 className="font-bold text-lg mb-2" style={{ color: cenario.cor }}>
                      {cenario.nome}
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-400">Aporte Mensal:</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          R$ {cenario.aporteMensal.toLocaleString("pt-BR")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-400">Aporte Extra:</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          R$ {cenario.aporteExtra.toLocaleString("pt-BR")}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Seção 1: Aumentar Aporte Mensal */}
            <Card className="p-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  <ArrowUpCircle className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  Aumentar Aporte Mensal
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="novoAporte" className="text-base font-medium">
                    Novo Valor de Aporte Mensal (R$)
                  </Label>
                  <Input
                    id="novoAporte"
                    type="number"
                    value={novoAporteMensal}
                    onChange={(e) => setNovoAporteMensal(parseFloat(e.target.value) || 0)}
                    placeholder="Digite o novo valor mensal"
                    className="mt-2 text-lg"
                  />
                </div>

                <Button
                  onClick={handleAtualizarAporte}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-6"
                >
                  <Calculator className="w-5 h-5 mr-2" />
                  Recalcular Projeção
                </Button>

                {novoAporteMensal !== dadosFinanceiros.investimentoMensal && (
                  <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                    <p className="text-sm text-slate-700 dark:text-slate-300">
                      💡 Aumentando seu aporte para{" "}
                      <span className="font-bold text-blue-600 dark:text-blue-400">
                        R$ {novoAporteMensal.toLocaleString("pt-BR")}
                      </span>
                      , você pode acelerar significativamente sua jornada!
                    </p>
                  </div>
                )}
              </div>
            </Card>

            {/* Seção 2: Aporte Extra */}
            <Card className="p-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  Adicionar Aporte Extra
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="aporteExtra" className="text-base font-medium">
                    Valor Extra para Investir (R$)
                  </Label>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                    Ex: Herança, bônus, 13º salário, venda de bem, etc.
                  </p>
                  <Input
                    id="aporteExtra"
                    type="number"
                    value={aporteExtra || ""}
                    onChange={(e) => setAporteExtra(parseFloat(e.target.value) || 0)}
                    placeholder="Digite o valor extra"
                    className="mt-2 text-lg"
                  />
                </div>

                <Button
                  onClick={handleAdicionarAporteExtra}
                  className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold py-6"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Registrar Aporte Extra
                </Button>

                {projecaoComExtra && aporteExtra > 0 && (
                  <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 rounded-lg p-6 border-2 border-emerald-300 dark:border-emerald-700">
                    <div className="flex items-center gap-3 mb-4">
                      <Zap className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                        Impacto do Aporte Extra
                      </h3>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                          Tempo Anterior
                        </p>
                        <p className="text-2xl font-bold text-slate-700 dark:text-slate-300">
                          {projecao.tempoParaLiberdade} anos
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                          Novo Tempo
                        </p>
                        <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                          {projecaoComExtra.tempoParaLiberdade} anos
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-emerald-200 dark:border-emerald-800">
                      <p className="text-center text-lg font-semibold text-emerald-700 dark:text-emerald-400">
                        🎉 Você reduziu{" "}
                        {projecao.tempoParaLiberdade - projecaoComExtra.tempoParaLiberdade} anos
                        do seu tempo para liberdade financeira!
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Seção 3: Meta de Tempo */}
            <Card className="p-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  Definir Meta de Tempo
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="anosDesejados" className="text-base font-medium">
                    Em quantos anos você quer atingir a liberdade financeira?
                  </Label>
                  <Input
                    id="anosDesejados"
                    type="number"
                    value={anosDesejados || ""}
                    onChange={(e) => setAnosDesejados(parseFloat(e.target.value) || 0)}
                    placeholder="Digite o número de anos"
                    className="mt-2 text-lg"
                  />
                </div>

                {aporteNecessario > 0 && anosDesejados > 0 && (
                  <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30 rounded-lg p-6 border-2 border-orange-300 dark:border-orange-700">
                    <div className="flex items-center gap-3 mb-4">
                      <PiggyBank className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                        Aporte Necessário
                      </h3>
                    </div>

                    <div className="text-center space-y-3">
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        Para atingir liberdade financeira em{" "}
                        <span className="font-bold">{anosDesejados} anos</span>, você precisa
                        investir:
                      </p>
                      <p className="text-4xl font-bold text-orange-600 dark:text-orange-400">
                        R$ {aporteNecessario.toLocaleString("pt-BR")}
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">por mês</p>

                      {aporteNecessario > dadosFinanceiros.investimentoMensal && (
                        <div className="mt-4 pt-4 border-t border-orange-200 dark:border-orange-800">
                          <p className="text-sm text-slate-700 dark:text-slate-300">
                            📊 Você precisa aumentar seu aporte em{" "}
                            <span className="font-bold text-orange-600 dark:text-orange-400">
                              R${" "}
                              {(
                                aporteNecessario - dadosFinanceiros.investimentoMensal
                              ).toLocaleString("pt-BR")}
                            </span>{" "}
                            por mês
                          </p>
                        </div>
                      )}

                      {aporteNecessario <= dadosFinanceiros.investimentoMensal && (
                        <div className="mt-4 pt-4 border-t border-emerald-200 dark:border-emerald-800">
                          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                            ✅ Seu aporte atual já é suficiente para atingir essa meta!
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </TabsContent>

          {/* TAB: METAS E OBJETIVOS */}
          <TabsContent value="metas" className="space-y-6 mt-6">
            <Card className="p-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    Metas e Objetivos Financeiros
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Defina e acompanhe suas metas financeiras
                  </p>
                </div>
              </div>

              {/* Adicionar Nova Meta */}
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 rounded-lg p-6 border-2 border-purple-200 dark:border-purple-800 mb-6">
                <h3 className="font-semibold text-lg mb-4 text-slate-900 dark:text-slate-100">
                  Adicionar Nova Meta
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="metaTitulo">Título da Meta</Label>
                    <Input
                      id="metaTitulo"
                      value={novaMeta.titulo}
                      onChange={(e) =>
                        setNovaMeta({ ...novaMeta, titulo: e.target.value })
                      }
                      placeholder="Ex: Comprar um carro"
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="metaValorAlvo">Valor Alvo (R$)</Label>
                    <Input
                      id="metaValorAlvo"
                      type="number"
                      value={novaMeta.valorAlvo || ""}
                      onChange={(e) =>
                        setNovaMeta({
                          ...novaMeta,
                          valorAlvo: parseFloat(e.target.value) || 0,
                        })
                      }
                      placeholder="Ex: 50000"
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="metaValorAtual">Valor Atual (R$)</Label>
                    <Input
                      id="metaValorAtual"
                      type="number"
                      value={novaMeta.valorAtual || ""}
                      onChange={(e) =>
                        setNovaMeta({
                          ...novaMeta,
                          valorAtual: parseFloat(e.target.value) || 0,
                        })
                      }
                      placeholder="Ex: 10000"
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="metaPrazo">Prazo</Label>
                    <Input
                      id="metaPrazo"
                      value={novaMeta.prazo}
                      onChange={(e) =>
                        setNovaMeta({ ...novaMeta, prazo: e.target.value })
                      }
                      placeholder="Ex: 24 meses"
                      className="mt-2"
                    />
                  </div>
                </div>
                <Button
                  onClick={handleAdicionarMeta}
                  className="w-full mt-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Adicionar Meta
                </Button>
              </div>

              {/* Lista de Metas */}
              <div className="space-y-4">
                {metas.map((meta) => {
                  const progresso = (meta.valorAtual / meta.valorAlvo) * 100;
                  return (
                    <div
                      key={meta.id}
                      className={`bg-gradient-to-br rounded-lg p-6 border-2 ${
                        meta.concluida
                          ? "from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 border-emerald-300 dark:border-emerald-700"
                          : "from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                            {meta.titulo}
                          </h4>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            Prazo: {meta.prazo}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleConcluirMeta(meta.id)}
                            className={
                              meta.concluida
                                ? "bg-emerald-100 dark:bg-emerald-900"
                                : ""
                            }
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRemoverMeta(meta.id)}
                            className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600 dark:text-slate-400">
                            R$ {meta.valorAtual.toLocaleString("pt-BR")}
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            R$ {meta.valorAlvo.toLocaleString("pt-BR")}
                          </span>
                        </div>
                        <Progress value={progresso} className="h-3" />
                        <p className="text-center text-sm font-semibold text-slate-700 dark:text-slate-300">
                          {progresso.toFixed(1)}% concluído
                        </p>
                      </div>
                    </div>
                  );
                })}

                {metas.length === 0 && (
                  <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                    <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Nenhuma meta definida ainda. Adicione sua primeira meta acima!</p>
                  </div>
                )}
              </div>
            </Card>
          </TabsContent>

          {/* TAB: HISTÓRICO DE TRANSAÇÕES */}
          <TabsContent value="historico" className="space-y-6 mt-6">
            <Card className="p-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center">
                  <History className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    Histórico de Transações
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Acompanhe todos os seus aportes e ajustes
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {transacoes.map((transacao) => (
                  <div
                    key={transacao.id}
                    className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-lg border border-slate-200 dark:border-slate-700"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          transacao.tipo === "aporte"
                            ? "bg-blue-100 dark:bg-blue-900"
                            : transacao.tipo === "extra"
                            ? "bg-emerald-100 dark:bg-emerald-900"
                            : "bg-purple-100 dark:bg-purple-900"
                        }`}
                      >
                        {transacao.tipo === "aporte" && (
                          <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        )}
                        {transacao.tipo === "extra" && (
                          <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        )}
                        {transacao.tipo === "ajuste" && (
                          <Settings className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {transacao.descricao}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {new Date(transacao.data).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                        R$ {transacao.valor.toLocaleString("pt-BR")}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 uppercase">
                        {transacao.tipo}
                      </p>
                    </div>
                  </div>
                ))}

                {transacoes.length === 0 && (
                  <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                    <History className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Nenhuma transação registrada ainda.</p>
                  </div>
                )}
              </div>
            </Card>
          </TabsContent>

          {/* TAB: EDUCAÇÃO FINANCEIRA */}
          <TabsContent value="educacao" className="space-y-6 mt-6">
            <Card className="p-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    Educação Financeira
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Dicas e recursos para melhorar sua saúde financeira
                  </p>
                </div>
              </div>

              {/* Dicas Rápidas */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-amber-600" />
                  Dicas Rápidas
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 rounded-lg p-6 border-2 border-blue-200 dark:border-blue-800">
                    <h4 className="font-bold text-lg mb-2 text-blue-900 dark:text-blue-100">
                      💰 Regra dos 50-30-20
                    </h4>
                    <p className="text-sm text-slate-700 dark:text-slate-300">
                      Divida sua renda: 50% para necessidades, 30% para desejos e 20% para
                      investimentos e poupança. Esta é uma base sólida para organizar suas
                      finanças.
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 rounded-lg p-6 border-2 border-emerald-200 dark:border-emerald-800">
                    <h4 className="font-bold text-lg mb-2 text-emerald-900 dark:text-emerald-100">
                      📈 Juros Compostos
                    </h4>
                    <p className="text-sm text-slate-700 dark:text-slate-300">
                      Einstein chamou de "oitava maravilha do mundo". Quanto mais cedo você
                      começar a investir, mais tempo seu dinheiro terá para crescer
                      exponencialmente.
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 rounded-lg p-6 border-2 border-purple-200 dark:border-purple-800">
                    <h4 className="font-bold text-lg mb-2 text-purple-900 dark:text-purple-100">
                      🎯 Diversificação
                    </h4>
                    <p className="text-sm text-slate-700 dark:text-slate-300">
                      Não coloque todos os ovos na mesma cesta. Diversifique seus
                      investimentos entre diferentes classes de ativos para reduzir riscos e
                      maximizar retornos.
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30 rounded-lg p-6 border-2 border-orange-200 dark:border-orange-800">
                    <h4 className="font-bold text-lg mb-2 text-orange-900 dark:text-orange-100">
                      🚨 Reserva de Emergência
                    </h4>
                    <p className="text-sm text-slate-700 dark:text-slate-300">
                      Mantenha de 6 a 12 meses de despesas em uma aplicação de alta liquidez.
                      Isso protege você de imprevistos sem precisar vender investimentos de
                      longo prazo.
                    </p>
                  </div>
                </div>
              </div>

              {/* Recomendações de Estudo */}
              <div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-600" />
                  Recomendações de Estudo
                </h3>
                <div className="space-y-4">
                  {/* Livros */}
                  <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
                    <h4 className="font-bold text-lg mb-3 text-slate-900 dark:text-slate-100">
                      📚 Livros Essenciais
                    </h4>
                    <ul className="space-y-3 text-sm">
                      <li className="flex items-start gap-3">
                        <span className="text-blue-600 dark:text-blue-400 font-bold">1.</span>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            "Pai Rico, Pai Pobre" - Robert Kiyosaki
                          </p>
                          <p className="text-slate-600 dark:text-slate-400">
                            Fundamentos sobre mentalidade financeira e construção de riqueza.
                          </p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-blue-600 dark:text-blue-400 font-bold">2.</span>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            "O Homem Mais Rico da Babilônia" - George S. Clason
                          </p>
                          <p className="text-slate-600 dark:text-slate-400">
                            Princípios atemporais de gestão financeira através de parábolas.
                          </p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-blue-600 dark:text-blue-400 font-bold">3.</span>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            "Os Segredos da Mente Milionária" - T. Harv Eker
                          </p>
                          <p className="text-slate-600 dark:text-slate-400">
                            Como reprogramar sua mente para o sucesso financeiro.
                          </p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-blue-600 dark:text-blue-400 font-bold">4.</span>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            "Do Mil ao Milhão" - Thiago Nigro
                          </p>
                          <p className="text-slate-600 dark:text-slate-400">
                            Guia prático de investimentos para o mercado brasileiro.
                          </p>
                        </div>
                      </li>
                    </ul>
                  </div>

                  {/* Cursos e Canais */}
                  <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
                    <h4 className="font-bold text-lg mb-3 text-slate-900 dark:text-slate-100">
                      🎓 Cursos e Canais Recomendados
                    </h4>
                    <ul className="space-y-3 text-sm">
                      <li className="flex items-start gap-3">
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                          •
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            Me Poupe! - Nathalia Arcuri
                          </p>
                          <p className="text-slate-600 dark:text-slate-400">
                            Canal no YouTube com dicas práticas de finanças pessoais.
                          </p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                          •
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            O Primo Rico - Thiago Nigro
                          </p>
                          <p className="text-slate-600 dark:text-slate-400">
                            Conteúdo sobre investimentos e educação financeira.
                          </p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                          •
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            Investidor Sardinha - Raul Sena
                          </p>
                          <p className="text-slate-600 dark:text-slate-400">
                            Análises de mercado e estratégias de investimento.
                          </p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                          •
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            B3 Educação
                          </p>
                          <p className="text-slate-600 dark:text-slate-400">
                            Cursos gratuitos sobre o mercado financeiro brasileiro.
                          </p>
                        </div>
                      </li>
                    </ul>
                  </div>

                  {/* Conceitos Importantes */}
                  <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
                    <h4 className="font-bold text-lg mb-3 text-slate-900 dark:text-slate-100">
                      🧠 Conceitos Importantes para Dominar
                    </h4>
                    <div className="grid md:grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-slate-700 dark:text-slate-300">
                          Renda Fixa vs Renda Variável
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-slate-700 dark:text-slate-300">
                          Tesouro Direto
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-slate-700 dark:text-slate-300">
                          Fundos de Investimento
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-slate-700 dark:text-slate-300">
                          Ações e Dividendos
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-slate-700 dark:text-slate-300">
                          Fundos Imobiliários (FIIs)
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-slate-700 dark:text-slate-300">
                          Imposto de Renda sobre Investimentos
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-slate-700 dark:text-slate-300">
                          Perfil de Investidor
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-slate-700 dark:text-slate-300">
                          Rebalanceamento de Carteira
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
