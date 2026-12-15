// Traductions des textes de la plaque d'essai, de l'analyse CEM et du guide d'équipements : le français et l'anglais sont écrits dans le code,
// les autres langues sont des tableaux alignés sur la liste anglaise (en.ts).
import ar from './ar'; import de from './de'; import en from './en'; import es from './es'; import pt from './pt'; import sw from './sw';
const TABLES: Record<string, string[]> = { ar, de, es, pt, sw }; const INDEX = new Map(en.map((s, i) => [s, i]));
export const BT_EN = en, BT_TABLES = TABLES;
// Textes à trous : « {} » reçoit une valeur (nombre, nom…) laissée telle quelle, ou traduite si elle figure aussi dans la liste.
const TPL = en.flatMap((s, i) => s.includes('{}') ? [{ i, re: new RegExp('^' + s.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\}/g, '(.+?)') + '$', 's') }] : []);
export function bt(lang: string, s: string): string {
  const i = INDEX.get(s); if (i !== undefined) return TABLES[lang]?.[i] ?? s;
  for (const t of TPL) { const m = t.re.exec(s); const tr = m && TABLES[lang]?.[t.i]; if (m && tr) { let k = 1; return tr.replace(/\{\}/g, () => bt(lang, m[k++])); } }
  return s;
}
export const pick = (lang: string, fr: string, en: string) => lang === 'fr' ? fr : lang === 'en' ? en : bt(lang, en);
