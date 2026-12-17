// Nombres écrits selon la langue choisie : « 3,3 » en français et en allemand, « 3.3 » en anglais. Chiffres latins partout, y compris en arabe ; le portugais est celui du Portugal (pt-PT), comme les textes.
export const nfOf = (lang: string) => (v: number, d = 0) => v.toLocaleString(lang === 'ar' ? 'ar-u-nu-latn' : lang === 'pt' ? 'pt-PT' : lang, { minimumFractionDigits: d, maximumFractionDigits: d });

// Les constats arrivent avec leurs nombres en texte (« 3.3 ») : on les réécrit selon la langue, les noms (« ESP1 ») restent tels quels.
export const localArgs = (args: string[], nf: ReturnType<typeof nfOf>) => args.map(a => /^-?\d+\.\d+$/.test(a) ? nf(+a, a.length - a.indexOf('.') - 1) : a);
