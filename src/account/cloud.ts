// Compte facultatif (Supabase) : connexion et projets en ligne. Sans configuration, rien n'apparaît et rien n'est chargé.
// Les deux valeurs ci-dessous sont PUBLIQUES par conception (adresse du projet et clé « publishable » / « anon ») : la protection
// vient des règles de la base (scripts/supabase.sql). Ne jamais mettre ici une clé « secret » ou « service_role ».
import type { SupabaseClient } from '@supabase/supabase-js';

const URL_ = import.meta.env.VITE_SUPABASE_URL || '';
const KEY = import.meta.env.VITE_SUPABASE_KEY || '';
export const configured = !!(URL_ && KEY);

export const PROVIDERS = { google: 'Google', github: 'GitHub', azure: 'Microsoft', apple: 'Apple' } as const;
export type ProviderId = keyof typeof PROVIDERS;
export interface CloudProject { id: string; title: string; updated_at: string }

let client: Promise<SupabaseClient> | undefined;
export const db = () => client ??= import('@supabase/supabase-js').then(m => m.createClient(URL_, KEY, { auth: { flowType: 'pkce', detectSessionInUrl: false } }));

const check = <R extends { data?: unknown; error: { message: string } | null }>(r: R) => { if (r.error) throw new Error(r.error.message); return r.data as R['data']; };

// Seuls les comptes réellement activés dans Supabase sont proposés.
export async function providers(): Promise<ProviderId[]> {
  const r = await fetch(`${URL_}/auth/v1/settings`, { headers: { apikey: KEY } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const { external } = await r.json() as { external: Record<string, boolean> };
  return (Object.keys(PROVIDERS) as ProviderId[]).filter(p => external[p]);
}

export async function signIn(provider: ProviderId) {
  check(await (await db()).auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + location.pathname + '?auth=1', scopes: provider === 'azure' ? 'email' : undefined } }));
}
export async function finishSignIn(code: string) { check(await (await db()).auth.exchangeCodeForSession(code)); }
export async function signOut() { check(await (await db()).auth.signOut({ scope: 'local' })); }
export async function currentUser(): Promise<string | null> {
  const u = (await (await db()).auth.getSession()).data.session?.user;
  return u ? u.email ?? u.id : null;
}

export async function listProjects() {
  return check(await (await db()).from('projects').select('id,title,updated_at').order('updated_at', { ascending: false })) as CloudProject[];
}
// même titre = même projet : la sauvegarde le remplace
export async function saveProject(title: string, data: string) {
  check(await (await db()).from('projects').upsert({ title, data, updated_at: new Date().toISOString() }, { onConflict: 'user_id,title' }));
}
export async function readProject(id: string) {
  return (check(await (await db()).from('projects').select('data').eq('id', id).single()) as { data: string }).data;
}
export async function deleteProject(id: string) { check(await (await db()).from('projects').delete().eq('id', id)); }
export async function deleteAccount() { check(await (await db()).rpc('delete_me')); await signOut(); }
