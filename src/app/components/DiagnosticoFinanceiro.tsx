"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, CheckCircle2, TrendingUp, Target, Sparkles, Calculator, Clock, Zap, Lock, Unlock, Star, Trophy, Rocket } from "lucide-react";
import { perguntas } from "../data/perguntas";
import { analisarResposta, calcularRendaPassiva } from "../lib/analisador";

interface Resposta {
  perguntaId: number;
  pergunta: string;
  resposta: string;
  timestamp: Date;
}

interface DadosFinanceiros {
  custoVidaMensal: number;
  reservaEmergencia: number;
  dividas: number;
  investimentoMensal: number;
}

export function DiagnosticoFinanceiro() {
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [respostas, setRespostas] = useState<Resposta[]>([]);
  const [respostaAtual, setRespostaAtual] = useState("");
  const [analise, setAnalise] = useState<any>(null);
  const [showAnalise, setShowAnalise] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [dadosFinanceiros, setDadosFinanceiros] = useState<DadosFinanceiros>({
    custoVidaMensal: 0,
    reservaEmergencia: 0,
    dividas: 0,
    investimentoMensal: 0,
  });

  const perguntaAtual = perguntas.find((p) => p.id === currentQuestion);
  const progress = (currentQuestion / 39) * 100;

  // Mostrar análise com CTAs estratégicos em pontos-chave
  const mostrarAnaliseCompleta = currentQuestion === 10 || currentQuestion === 20 || currentQuestion === 30 || currentQuestion === 39;

  // Mensagens motivacionais baseadas no progresso
  const getMensagemMotivacional = () => {
    if (progress < 25) return "🚀 Você está descobrindo seu potencial financeiro...";
    if (progress < 50) return "⭐ Ótimo progresso! Seu futuro está se desenhando...";
    if (progress < 75) return "🔥 Quase lá! Insights valiosos estão sendo revelados...";
    return "💎 Última etapa! Prepare-se para desbloquear seu plano completo...";
  };

  const handleSubmit = () => {
    if (!respostaAtual.trim()) return;

    // Salvar resposta
    const novaResposta: Resposta = {
      perguntaId: currentQuestion,
      pergunta: perguntaAtual?.pergunta || "",
      resposta: respostaAtual,
      timestamp: new Date(),
    };

    const novasRespostas = [...respostas, novaResposta];
    setRespostas(novasRespostas);

    // Capturar dados críticos para cálculos
    const novoDados = { ...dadosFinanceiros };
    if (currentQuestion === 2) {
      novoDados.reservaEmergencia = parseFloat(respostaAtual) || 0;
    } else if (currentQuestion === 6) {
      novoDados.dividas = parseFloat(respostaAtual) || 0;
    } else if (currentQuestion === 9) {
      novoDados.investimentoMensal = parseFloat(respostaAtual) || 0;
    } else if (currentQuestion === 32) {
      novoDados.custoVidaMensal = parseFloat(respostaAtual) || 0;
    }
    setDadosFinanceiros(novoDados);

    // Gerar análise em pontos estratégicos
    if (mostrarAnaliseCompleta) {
      const analiseGerada = analisarResposta(
        currentQuestion,
        respostaAtual,
        perguntaAtual?.tipo || "aberto"
      );
      setAnalise(analiseGerada);
      setShowAnalise(true);
    } else {
      handleProximaPergunta();
    }

    // Salvar no localStorage
    localStorage.setItem("diagnostico_respostas", JSON.stringify(novasRespostas));
    localStorage.setItem("diagnostico_dados", JSON.stringify(novoDados));
  };

  const handleProximaPergunta = () => {
    if (currentQuestion === 39) {
      setCompleted(true);
      localStorage.setItem("diagnostico_completed", "true");
    } else {
      setCurrentQuestion(currentQuestion + 1);
      setRespostaAtual("");
      setShowAnalise(false);
      setAnalise(null);
    }
  };

  // Carregar dados salvos
  useEffect(() => {
    const savedRespostas = localStorage.getItem("diagnostico_respostas");
    const savedCompleted = localStorage.getItem("diagnostico_completed");
    const savedDados = localStorage.getItem("diagnostico_dados");

    if (savedRespostas) {
      const parsed = JSON.parse(savedRespostas);
      setRespostas(parsed);
      if (parsed.length > 0 && parsed.length < 39) {
        setCurrentQuestion(parsed.length + 1);
      }
    }

    if (savedDados) {
      setDadosFinanceiros(JSON.parse(savedDados));
    }

    if (savedCompleted === "true") {
      setCompleted(true);
    }
  }, []);

  if (completed) {
    const projecao = calcularRendaPassiva(dadosFinanceiros);

    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-emerald-50 via-teal-50 to-blue-50 dark:from-emerald-950 dark:via-teal-950 dark:to-blue-950">
        <Card className="max-w-4xl w-full p-8 md:p-12 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-2 border-emerald-300 dark:border-emerald-700 shadow-2xl">
          <div className="space-y-8">
            {/* Header de Conclusão com Animação */}
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 via-teal-500 to-blue-500 rounded-full flex items-center justify-center shadow-2xl animate-pulse">
                  <Trophy className="w-14 h-14 text-white" />
                </div>
              </div>

              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 bg-clip-text text-transparent">
                🎉 Parabéns! Diagnóstico Completo!
              </h1>

              <p className="text-xl text-slate-700 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
                Você está a <span className="font-bold text-emerald-600 dark:text-emerald-400">um clique</span> de desbloquear seu{" "}
                <span className="font-bold text-transparent bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text">
                  caminho personalizado para a Liberdade Financeira
                </span>
                !
              </p>
            </div>

            {/* Preview dos Resultados (Bloqueados) */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/50 to-white dark:via-slate-900/50 dark:to-slate-900 z-10 flex items-center justify-center backdrop-blur-sm rounded-xl">
                <div className="text-center space-y-4 p-6">
                  <Lock className="w-16 h-16 text-emerald-600 dark:text-emerald-400 mx-auto" />
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    🔒 Conteúdo Bloqueado
                  </h3>
                  <p className="text-lg text-slate-700 dark:text-slate-300 max-w-md">
                    Desbloqueie agora para ver sua projeção completa, gráficos interativos e plano de ação personalizado!
                  </p>
                </div>
              </div>

              {/* Preview Blur */}
              <div className="grid md:grid-cols-3 gap-4 blur-sm">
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
                    Para atingir liberdade financeira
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
                    R$ {projecao.capitalNecessario.toLocaleString('pt-BR')}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Para gerar renda passiva desejada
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
                    R$ {dadosFinanceiros.investimentoMensal.toLocaleString('pt-BR')}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Investimento atual por mês
                  </p>
                </Card>
              </div>
            </div>

            {/* Benefícios do Dashboard */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 rounded-xl p-6 border-2 border-amber-300 dark:border-amber-700">
              <div className="flex items-center gap-3 mb-4">
                <Star className="w-7 h-7 text-amber-600 dark:text-amber-400" />
                <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  ✨ O Que Você Vai Desbloquear no RendaViva
                </h3>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  "📊 Gráficos interativos de projeção de 30 anos",
                  "🎯 Simulador de cenários e metas personalizadas",
                  "📈 Comparativo de estratégias de investimento",
                  "💡 Plano de ação detalhado passo a passo",
                  "🔄 Acompanhamento de progresso em tempo real",
                  "📚 Biblioteca de educação financeira exclusiva",
                  "🚀 Dicas personalizadas para acelerar resultados",
                  "💰 Calculadora de renda passiva avançada"
                ].map((beneficio, i) => (
                  <div key={i} className="flex items-start gap-3 bg-white/50 dark:bg-slate-800/50 p-3 rounded-lg">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                    <p className="text-slate-700 dark:text-slate-300 text-sm font-medium">
                      {beneficio}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA Principal - SUPER DESTACADO */}
            <div className="bg-gradient-to-br from-emerald-500 via-teal-500 to-blue-500 rounded-2xl p-8 shadow-2xl border-4 border-emerald-300 dark:border-emerald-600">
              <div className="text-center space-y-6">
                <div className="flex justify-center">
                  <Unlock className="w-16 h-16 text-white animate-bounce" />
                </div>
                
                <h3 className="text-3xl md:text-4xl font-bold text-white">
                  🎁 Desbloqueie Seu Futuro Financeiro Agora!
                </h3>
                
                <p className="text-xl text-white/90 leading-relaxed max-w-2xl mx-auto">
                  Você investiu tempo respondendo 39 perguntas. Não deixe esse conhecimento valioso escapar!
                  <span className="block mt-2 font-bold text-2xl">
                    ⏰ Acesso ao RendaViva Completo por apenas R$ 97,00
                  </span>
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                  <Button
                    size="lg"
                    className="bg-white text-emerald-600 hover:bg-emerald-50 px-10 py-7 text-xl font-bold shadow-2xl hover:shadow-3xl transition-all hover:scale-105 border-4 border-white"
                    onClick={() => {
                      window.location.href = "/dashboard";
                    }}
                  >
                    <Rocket className="w-6 h-6 mr-3" />
                    DESBLOQUEAR RENDAVIVA AGORA
                    <Sparkles className="w-6 h-6 ml-3" />
                  </Button>
                </div>

                <div className="flex items-center justify-center gap-6 text-white/90 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Acesso Vitalício</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Atualizações Gratuitas</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Suporte Incluso</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Urgência e Escassez */}
            <div className="text-center space-y-2">
              <p className="text-lg font-semibold text-red-600 dark:text-red-400">
                ⚠️ Oferta por tempo limitado! Apenas 47 vagas restantes hoje.
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Mais de 1.247 pessoas já transformaram suas finanças com o RendaViva
              </p>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (!showAnalise) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-950 dark:via-blue-950 dark:to-indigo-950">
        <Card className="max-w-2xl w-full p-6 md:p-8 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm shadow-2xl border-2 border-blue-200 dark:border-blue-800">
          {/* Header com Progress Melhorado */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Pergunta {currentQuestion} de 39
              </span>
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1 rounded-full">
                {Math.round(progress)}% Completo
              </span>
            </div>
            <Progress value={progress} className="h-3 bg-slate-200 dark:bg-slate-700" />
            
            {/* Mensagem Motivacional */}
            <p className="text-center text-sm font-medium text-blue-600 dark:text-blue-400 mt-3 animate-pulse">
              {getMensagemMotivacional()}
            </p>
          </div>

          {/* Categoria com Badge Melhorado */}
          <div className="mb-4">
            <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-bold bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg">
              📋 {perguntaAtual?.categoria}
            </span>
          </div>

          {/* Pergunta com Destaque */}
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100 mb-6 leading-tight">
            {perguntaAtual?.pergunta}
          </h2>

          {/* Input com Feedback Visual */}
          <div className="space-y-4">
            {perguntaAtual?.tipo === "aberto" ? (
              <Textarea
                value={respostaAtual}
                onChange={(e) => setRespostaAtual(e.target.value)}
                placeholder="Digite sua resposta detalhada aqui..."
                className="min-h-[140px] text-base border-2 focus:border-blue-500 dark:focus:border-blue-400 transition-all"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.ctrlKey) {
                    handleSubmit();
                  }
                }}
              />
            ) : (
              <Input
                value={respostaAtual}
                onChange={(e) => setRespostaAtual(e.target.value)}
                placeholder={
                  perguntaAtual?.tipo === "numerico"
                    ? "Digite um número..."
                    : "Digite sua resposta..."
                }
                type={perguntaAtual?.tipo === "numerico" ? "number" : "text"}
                className="text-base border-2 focus:border-blue-500 dark:focus:border-blue-400 transition-all py-6"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSubmit();
                  }
                }}
              />
            )}

            <Button
              onClick={handleSubmit}
              disabled={!respostaAtual.trim()}
              className="w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 text-white font-bold py-7 text-lg shadow-xl hover:shadow-2xl transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {currentQuestion === 39 ? (
                <>
                  <Trophy className="w-6 h-6 mr-2" />
                  Finalizar e Ver Resultados
                  <Sparkles className="w-6 h-6 ml-2" />
                </>
              ) : (
                <>
                  Continuar Jornada
                  <ArrowRight className="w-6 h-6 ml-2" />
                </>
              )}
            </Button>
          </div>

          {/* Dica e Incentivo */}
          <div className="mt-6 space-y-3">
            {perguntaAtual?.tipo === "aberto" && (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
                💡 Dica: Ctrl + Enter para enviar rapidamente
              </p>
            )}
            
            {/* Mini CTA durante o fluxo */}
            {progress > 25 && (
              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 rounded-lg p-4 border border-emerald-200 dark:border-emerald-800">
                <p className="text-sm text-center text-slate-700 dark:text-slate-300">
                  <Sparkles className="w-4 h-4 inline mr-1 text-emerald-600" />
                  Cada resposta está construindo seu <span className="font-bold text-emerald-600 dark:text-emerald-400">plano financeiro personalizado no RendaViva</span>!
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-950 dark:via-blue-950 dark:to-indigo-950">
      <Card className="max-w-3xl w-full p-6 md:p-8 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm shadow-2xl border-2 border-blue-200 dark:border-blue-800">
        {/* Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Pergunta {currentQuestion} de 39
            </span>
            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1 rounded-full">
              {Math.round(progress)}% Completo
            </span>
          </div>
          <Progress value={progress} className="h-3" />
        </div>

        {/* Análise com CTAs Estratégicos */}
        <div className="space-y-6">
          {/* 1. Análise Parcial */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 rounded-xl p-6 border-2 border-blue-300 dark:border-blue-700 shadow-lg">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-3">
                  📊 Análise do Seu Progresso
                </h3>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-base">
                  {analise?.analiseParcial}
                </p>
              </div>
            </div>
          </div>

          {/* 2. Insight Estratégico */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 rounded-xl p-6 border-2 border-amber-300 dark:border-amber-700 shadow-lg">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-600 to-orange-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
                <Target className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-3">
                  💡 Insight Personalizado
                </h3>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-base">
                  {analise?.insightEstrategico}
                </p>
              </div>
            </div>
          </div>

          {/* 3. CTA Estratégico com Benefícios */}
          <div className="bg-gradient-to-br from-emerald-500 via-teal-500 to-blue-500 rounded-xl p-6 border-2 border-emerald-300 dark:border-emerald-600 shadow-2xl">
            <div className="flex items-start gap-4">
              <Sparkles className="w-8 h-8 text-white flex-shrink-0 mt-1 animate-pulse" />
              <div className="flex-1 text-white">
                <h3 className="text-xl font-bold mb-3">
                  ✨ Desbloqueie Análises Completas no RendaViva
                </h3>
                <p className="leading-relaxed mb-4 text-white/90">
                  No <span className="font-bold">RendaViva</span>, você terá acesso a:
                </p>
                <ul className="space-y-2 mb-4">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <span className="text-sm">Cálculos detalhados com gráficos interativos</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <span className="text-sm">Projeções personalizadas de 10, 20 e 30 anos</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <span className="text-sm">Comparativo de cenários de investimento</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <span className="text-sm">Plano de ação passo a passo para suas metas</span>
                  </li>
                </ul>
                <p className="text-sm text-white/80 italic">
                  Continue respondendo para desbloquear seu acesso exclusivo ao final! 🎁
                </p>
              </div>
            </div>
          </div>

          {/* Botão Próxima Pergunta - Destacado */}
          <Button
            onClick={handleProximaPergunta}
            className="w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 text-white font-bold py-7 text-lg shadow-xl hover:shadow-2xl transition-all hover:scale-[1.02]"
          >
            {currentQuestion === 39 ? (
              <>
                <Trophy className="w-6 h-6 mr-2" />
                Finalizar e Desbloquear RendaViva
                <Sparkles className="w-6 h-6 ml-2" />
              </>
            ) : (
              <>
                Continuar Construindo Meu Plano
                <ArrowRight className="w-6 h-6 ml-2" />
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
}
