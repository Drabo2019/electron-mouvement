import type { SimNotes } from './sim';
type NW = { intro: string; st: string; sy: string; sk: string; net: string; go: string };
// Notes écrites dans le circuit simulé : ce qui est réel, remplacé ou absent.
export const mkNotes = (w: NW) => (n: SimNotes) => [w.intro, n.standIn.length ? w.st.replace('{n}', n.standIn.join(', ')) : '', n.synthetic.length ? w.sy.replace('{n}', n.synthetic.join(', ')) : '', n.skipped.length ? w.sk.replace('{n}', n.skipped.join(', ')) : '', n.network ? w.net.replace('{p}', n.network.toUpperCase()) : '', w.go].filter(Boolean).join(' ');
