import type { SimNotes } from './sim';
type NW = { intro: string; st: string; sy: string; sk: string; net: string; go: string };
// Notes écrites dans le circuit simulé : ce qui est réel, remplacé ou absent.
export const mkNotes = (w: NW) => (n: SimNotes) => [w.intro, n.standIn.length ? w.st.replace('{n}', n.standIn.join(', ')) : '', n.synthetic.length ? w.sy.replace('{n}', n.synthetic.join(', ')) : '', n.skipped.length ? w.sk.replace('{n}', n.skipped.join(', ')) : '', n.network ? w.net.replace('{p}', n.network.toUpperCase()) : '', w.go].filter(Boolean).join(' ');

// Accord au pluriel selon les règles de la langue (Intl.PluralRules) : « 1 erreur », « 2 erreurs »…
export const pl = (lang: string, f: Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }) => { const r = new Intl.PluralRules(lang); return (n: number) => f[r.select(n)] ?? f.other; };
