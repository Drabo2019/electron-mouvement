// Modules optionnels : téléchargés une fois (internet) OU installés depuis un fichier .empack reçu hors-ligne.
// Sécurité : un module n'est exécuté que si son empreinte SHA-256 figure dans le manifeste de l'application.
export interface ModInfo { id: string; name: string; version: string; license: string; file: string; size: number; sha256: string }
const CACHE = 'em-modules-v1', req = (id: string) => new Request('/em-modules/' + id);

export const sha256 = async (b: ArrayBuffer) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('');
export async function manifest(): Promise<ModInfo[]> {
  try { const r = await fetch('modules/manifest.json'); if (r.ok) { const j = await r.json(); return Array.isArray(j.modules) ? j.modules : []; } } catch { /* hors-ligne et jamais mis en cache */ }
  return [];
}
const store = async () => { if (typeof caches === 'undefined') throw new Error('Stockage indisponible dans ce contexte'); return caches.open(CACHE); };
export async function installed(): Promise<Set<string>> {
  try { const c = await store(); return new Set((await c.keys()).map(r => new URL(r.url).pathname.replace('/em-modules/', ''))); } catch { return new Set(); }
}
async function put(info: ModInfo, bytes: ArrayBuffer) {
  if (await sha256(bytes) !== info.sha256) throw new Error('Empreinte invalide : module refusé');
  await (await store()).put(req(info.id), new Response(bytes.slice(0)));
}
export async function download(info: ModInfo) { const r = await fetch(info.file); if (!r.ok) throw new Error('Téléchargement impossible (' + r.status + ')'); await put(info, await r.arrayBuffer()); }
export async function installFromFile(file: File, list: ModInfo[]): Promise<ModInfo> {
  if (file.size > 5_000_000) throw new Error('Fichier trop volumineux');
  const bytes = await file.arrayBuffer(); const h = await sha256(bytes); const info = list.find(m => m.sha256 === h);
  if (!info) throw new Error('Fichier non reconnu : seuls les modules officiels sont acceptés.');
  await put(info, bytes); return info;
}
export async function exportModule(id: string): Promise<Blob | null> { const r = await (await store()).match(req(id)); return r ? r.blob() : null; }
export async function remove(id: string) { await (await store()).delete(req(id)); }
export async function loadModule<T = any>(id: string): Promise<T> {
  const info = (await manifest()).find(m => m.id === id); if (!info) throw new Error('Module inconnu : ' + id);
  const r = await (await store()).match(req(id)); if (!r) throw new Error('MODULE_MISSING');
  const bytes = await r.arrayBuffer(); if (await sha256(bytes) !== info.sha256) throw new Error('Module altéré : retirez-le et réinstallez-le');
  const url = URL.createObjectURL(new Blob([bytes], { type: 'text/javascript' }));
  try { return await import(/* @vite-ignore */ url); } finally { URL.revokeObjectURL(url); }
}
