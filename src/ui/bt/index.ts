// Traductions des textes de la plaque d'essai, de l'analyse CEM et du guide d'équipements : le français et l'anglais sont écrits dans le code,
// les autres langues sont des tableaux alignés sur la liste anglaise (en.ts).
import ar from './ar'; import de from './de'; import en from './en'; import es from './es'; import pt from './pt'; import sw from './sw';
const TABLES: Record<string, string[]> = { ar, de, es, pt, sw }; const INDEX = new Map(en.map((s, i) => [s, i]));
export const BT_EN = en, BT_TABLES = TABLES;
export function bt(lang: string, s: string): string { const i = INDEX.get(s); return i === undefined ? s : TABLES[lang]?.[i] ?? s; }
export const pick = (lang: string, fr: string, en: string) => lang === 'fr' ? fr : lang === 'en' ? en : bt(lang, en);
