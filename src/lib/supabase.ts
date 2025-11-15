import { createClient } from '@supabase/supabase-js';

// Configuração do cliente Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Tipos para o banco de dados
export interface Usuario {
  id: string;
  email?: string;
  nome?: string;
  created_at: string;
  updated_at: string;
}

export interface DiagnosticoFinanceiro {
  id: string;
  usuario_id: string;
  custo_vida_mensal: number;
  reserva_emergencia: number;
  dividas: number;
  investimento_mensal: number;
  tempo_para_liberdade: number;
  capital_necessario: number;
  renda_mensal_passiva: number;
  status: 'crítico' | 'atenção' | 'bom' | 'excelente';
  completed_at: string;
  created_at: string;
  updated_at: string;
}

export interface Meta {
  id: string;
  usuario_id: string;
  titulo: string;
  valor_alvo: number;
  valor_atual: number;
  prazo: string;
  concluida: boolean;
  created_at: string;
  updated_at: string;
}

export interface Transacao {
  id: string;
  usuario_id: string;
  tipo: 'aporte' | 'extra' | 'ajuste';
  valor: number;
  descricao: string;
  data: string;
  created_at: string;
}
