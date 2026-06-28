import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'CRITICAL ERROR: As variáveis de ambiente do Supabase não foram detectadas no arquivo .env.local.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

/**
 * Injeta o Tenant ID na memória RAM do Postgres.
 * Solução contra loops massivos no RLS (O(1) Performance).
 */
export async function initPostgresTenantSession(tenantId: string): Promise<void> {
  const { error } = await supabase.rpc('set_config', {
    setting: 'app.current_tenant_id',
    value: tenantId,
    is_local: false,
  });

  if (error) {
    console.error('DATABASE_SESSION_CONTEXT_ERROR: Falha ao injetar tenant_id na sessão.');
    throw new Error('DATABASE_SESSION_CONTEXT_ERROR');
  }
}