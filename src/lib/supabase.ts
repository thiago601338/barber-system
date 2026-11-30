import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

const draft = import.meta.env.VITE_BARBER_DRAFT_DIRECT_MEDIA === 'true'
export const isConfigured = Boolean(url && key && (!draft || url === 'https://api-barber.goobusca.com.br'))
export const supabase: SupabaseClient | null = isConfigured
  ? createClient(url, key, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true },
    })
  : null

export function requireSupabase(): SupabaseClient {
  if (!supabase) throw new Error('Conexão com o Supabase ainda não configurada.')
  return supabase
}

export async function authedApi<T>(path: string, body: Record<string, unknown>): Promise<T> {
  if(document.querySelector('.guided-tour-training'))throw new Error('Modo de treino: nenhuma ação real é enviada. Termine ou saia do guia para operar o sistema.')
  const client = requireSupabase()
  const { data } = await client.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('Entre na sua conta para continuar.')
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  })
  const payload = await response.json().catch(() => ({})) as { error?: string } & T
  if (!response.ok) throw new Error(payload.error || `Não foi possível concluir (${response.status}).`)
  return payload
}

export async function authedGet<T>(path: string): Promise<T> {
  const client = requireSupabase()
  const { data } = await client.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('Entre na sua conta para continuar.')
  const response = await fetch(path, { headers: { Authorization: `Bearer ${token}` } })
  const payload = await response.json().catch(() => ({})) as { error?: string } & T
  if (!response.ok) throw new Error(payload.error || `Não foi possível consultar (${response.status}).`)
  return payload
}
