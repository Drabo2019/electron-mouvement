// Historique des tests d'un projet : chaque entrée garde les défauts trouvés, pour dire ce qui a été corrigé ou cassé depuis.
import type { Circuit } from './circuit';
import type { Cat, Check } from './selftest';

export interface Entry { at: number; defects: Check[]; unknown: Cat[] /* familles non calculées cette fois-là */; expects: string[] /* attentes vérifiées */ }
const wish = (k: Check) => `${k.partId}:${k.exp?.when}:${k.exp?.is}`;
const MAX = 20;

export const testLog = (c: Circuit) => (Array.isArray(c.testLog) ? c.testLog : []) as Entry[];

export function entry(checks: Check[], at: number): Entry {
  const unknown = new Set<Cat>(checks.some(k => k.code === 'blocked' || k.code === 'unstable') ? ['short', 'power', 'limits', 'behaviour'] : []);
  if (checks.some(k => k.code === 'expectUnknown')) unknown.add('behaviour');
  return { at, defects: checks.filter(k => k.status === 'fail' || k.status === 'warn'), unknown: [...unknown], expects: checks.filter(k => k.exp).map(wish) };
}

// un même défaut garde sa clé même si la valeur mesurée change ou si la pièce est renommée
const key = (k: Check) => [k.cat, k.code, k.partId ?? k.args[0], k.code === 'unwired' ? k.args[0]?.split('.')[1] : '', k.exp ? `${k.exp.when}:${k.exp.is}` : ''].join('|');
const sig = (e: Entry) => JSON.stringify([e.defects.map(k => `${k.status}|${key(k)}`).sort(), [...e.unknown].sort()]);

// Même résultat que la dernière fois : seule la date change. Sinon une entrée de plus.
export function record(log: Entry[], e: Entry): Entry[] {
  const last = log[log.length - 1];
  return last && sig(last) === sig(e) ? [...log.slice(0, -1), e] : [...log, e].slice(-MAX);
}

export function changes(before: Entry, after: Entry) {
  const only = (a: Entry, b: Entry) => { const has = new Set(b.defects.map(key)); return a.defects.filter(k => !has.has(key(k)) && !b.unknown.includes(k.cat)); };
  // une attente retirée ou modifiée n'a rien « corrigé »
  return { fixed: only(before, after).filter(k => !k.exp || after.expects.includes(wish(k))), appeared: only(after, before) };
}
