// Langue des messages d'erreur des interpréteurs : le français est la source ; l'arabe, l'allemand, le portugais, le swahili, l'anglais et l'espagnol sont des tables chargées à la demande (errAr.ts, errDe.ts, errPt.ts, errSw.ts, errEn.ts).
export let trErr: ((m: string) => string) | null = null;
export async function setErrLang(lang: string) { trErr = lang === 'ar' ? (await import('./errAr')).trAr : lang === 'de' ? (await import('./errDe')).trDe : lang === 'pt' ? (await import('./errPt')).trPt : lang === 'sw' ? (await import('./errSw')).trSw : lang === 'en' ? (await import('./errEn')).trEn : lang === 'es' ? (await import('./errEs')).trEs : null; }
export const tr = (m: string) => (trErr ? trErr(m) : m);
