import fr from './fr';
export type Dict = typeof fr;
export const LANGS = { fr: 'Français', en: 'English', de: 'Deutsch', pt: 'Português', ar: 'العربية', sw: 'Kiswahili', es: 'Español' } as const;
export type Lang = keyof typeof LANGS;
export const RTL: Lang[] = ['ar'];
// fr est inclus ; les autres langues sont téléchargées à la demande (~1 Ko chacune).
export async function loadDict(l: Lang): Promise<Dict> {
  switch (l) {
    case 'en': return (await import('./en')).default;
    case 'de': return (await import('./de')).default;
    case 'pt': return (await import('./pt')).default;
    case 'sw': return (await import('./sw')).default;
    case 'es': return (await import('./es')).default;
    case 'ar': return (await import('./ar')).default;
    default: return fr;
  }
}
export const detectLang = (): Lang => {
  try { const s = localStorage.getItem('electronmouvement.lang') as Lang | null; if (s && s in LANGS) return s; } catch { /* */ }
  const n = (navigator.language || 'fr').slice(0, 2) as Lang; return n in LANGS ? n : 'fr';
};
