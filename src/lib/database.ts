import { supabase } from './supabase';
import type { DiagnosticoFinanceiro, Meta, Transacao } from './supabase';

// ============================================
// FUNÇÕES PARA DIAGNÓSTICOS FINANCEIROS
// ============================================

export async function salvarDiagnostico(
  usuarioId: string,
  dados: {
    custoVidaMensal: number;
    reservaEmergencia: number;
    dividas: number;
    investimentoMensal: number;
    tempoParaLiberdade: number;
    capitalNecessario: number;
    rendaMensalPassiva: number;
    status: 'crítico' | 'atenção' | 'bom' | 'excelente';
  }
) {
  const { data, error } = await supabase
    .from('diagnosticos_financeiros')
    .insert({
      usuario_id: usuarioId,
      custo_vida_mensal: dados.custoVidaMensal,
      reserva_emergencia: dados.reservaEmergencia,
      dividas: dados.dividas,
      investimento_mensal: dados.investimentoMensal,
      tempo_para_liberdade: dados.tempoParaLiberdade,
      capital_necessario: dados.capitalNecessario,
      renda_mensal_passiva: dados.rendaMensalPassiva,
      status: dados.status,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function buscarUltimoDiagnostico(usuarioId: string) {
  const { data, error } = await supabase
    .from('diagnosticos_financeiros')
    .select('*')
    .eq('usuario_id', usuarioId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') throw error; // PGRST116 = não encontrado
  return data;
}

export async function atualizarDiagnostico(
  diagnosticoId: string,
  dados: Partial<DiagnosticoFinanceiro>
) {
  const { data, error } = await supabase
    .from('diagnosticos_financeiros')
    .update(dados)
    .eq('id', diagnosticoId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============================================
// FUNÇÕES PARA METAS
// ============================================

export async function criarMeta(
  usuarioId: string,
  meta: {
    titulo: string;
    valorAlvo: number;
    valorAtual: number;
    prazo: string;
  }
) {
  const { data, error } = await supabase
    .from('metas')
    .insert({
      usuario_id: usuarioId,
      titulo: meta.titulo,
      valor_alvo: meta.valorAlvo,
      valor_atual: meta.valorAtual,
      prazo: meta.prazo,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function buscarMetas(usuarioId: string) {
  const { data, error } = await supabase
    .from('metas')
    .select('*')
    .eq('usuario_id', usuarioId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function atualizarMeta(
  metaId: string,
  dados: Partial<Meta>
) {
  const { data, error } = await supabase
    .from('metas')
    .update(dados)
    .eq('id', metaId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deletarMeta(metaId: string) {
  const { error } = await supabase
    .from('metas')
    .delete()
    .eq('id', metaId);

  if (error) throw error;
}

export async function marcarMetaConcluida(metaId: string, concluida: boolean) {
  return atualizarMeta(metaId, { concluida });
}

// ============================================
// FUNÇÕES PARA TRANSAÇÕES
// ============================================

export async function criarTransacao(
  usuarioId: string,
  transacao: {
    tipo: 'aporte' | 'extra' | 'ajuste';
    valor: number;
    descricao: string;
    data: string;
  }
) {
  const { data, error } = await supabase
    .from('transacoes')
    .insert({
      usuario_id: usuarioId,
      tipo: transacao.tipo,
      valor: transacao.valor,
      descricao: transacao.descricao,
      data: transacao.data,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function buscarTransacoes(
  usuarioId: string,
  limite: number = 50
) {
  const { data, error } = await supabase
    .from('transacoes')
    .select('*')
    .eq('usuario_id', usuarioId)
    .order('data', { ascending: false })
    .limit(limite);

  if (error) throw error;
  return data || [];
}

export async function buscarTransacoesPorPeriodo(
  usuarioId: string,
  dataInicio: string,
  dataFim: string
) {
  const { data, error } = await supabase
    .from('transacoes')
    .select('*')
    .eq('usuario_id', usuarioId)
    .gte('data', dataInicio)
    .lte('data', dataFim)
    .order('data', { ascending: false });

  if (error) throw error;
  return data || [];
}

// ============================================
// FUNÇÕES PARA USUÁRIOS
// ============================================

export async function criarOuAtualizarUsuario(
  userId: string,
  dados: {
    email?: string;
    nome?: string;
  }
) {
  const { data, error } = await supabase
    .from('usuarios')
    .upsert({
      id: userId,
      email: dados.email,
      nome: dados.nome,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function buscarUsuario(userId: string) {
  const { data, error } = await supabase
    .from('usuarios')
    .select('*')
    .eq('id', userId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

// ============================================
// FUNÇÕES DE ESTATÍSTICAS
// ============================================

export async function calcularEstatisticas(usuarioId: string) {
  // Buscar último diagnóstico
  const diagnostico = await buscarUltimoDiagnostico(usuarioId);

  // Buscar metas
  const metas = await buscarMetas(usuarioId);
  const metasConcluidas = metas.filter((m) => m.concluida).length;
  const metasTotal = metas.length;

  // Buscar transações do último mês
  const dataInicio = new Date();
  dataInicio.setMonth(dataInicio.getMonth() - 1);
  const transacoes = await buscarTransacoesPorPeriodo(
    usuarioId,
    dataInicio.toISOString().split('T')[0],
    new Date().toISOString().split('T')[0]
  );

  const totalAportadoMes = transacoes.reduce(
    (acc, t) => acc + Number(t.valor),
    0
  );

  return {
    diagnostico,
    metas: {
      total: metasTotal,
      concluidas: metasConcluidas,
      progresso: metasTotal > 0 ? (metasConcluidas / metasTotal) * 100 : 0,
    },
    transacoes: {
      totalMes: totalAportadoMes,
      quantidade: transacoes.length,
    },
  };
}
