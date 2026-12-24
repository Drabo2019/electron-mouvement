// Publication communautaire : un projet = un fichier JSON autonome, partageable hors-ligne.
import { parseDez, type Circuit } from '../core/circuit';

export const LICENSES = ['CC-BY-SA-4.0', 'CC-BY-4.0', 'CC0-1.0', 'MIT'] as const;
export interface ProjectPack {
  kind: 'em-project'; v: 1;
  meta: { title: string; author: string; license: (typeof LICENSES)[number]; lang: string; level: 1 | 2 | 3; tags: string[]; aiAssisted: boolean; created: string; sha256: string };
  readme: string; circuit: Circuit;
}

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async (s: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));

export interface PublishInput { title: string; author: string; license: ProjectPack['meta']['license']; lang: string; level: 1 | 2 | 3; tags: string[]; aiAssisted: boolean; readme: string }

export async function makePack(c: Circuit, i: PublishInput): Promise<ProjectPack> {
  if (!i.title.trim() || !i.author.trim()) throw new Error('titre et auteur requis');
  if (!c.parts.length) throw new Error('circuit vide');
  const circuit = JSON.parse(JSON.stringify(c)) as Circuit; // copie ; ne contient jamais de clé API
  delete circuit.notebook; // le brouillon est personnel : il n'est pas publié
  const body = JSON.stringify({ circuit, readme: i.readme });
  return { kind: 'em-project', v: 1, readme: i.readme, circuit,
    meta: { title: i.title.trim(), author: i.author.trim(), license: i.license, lang: i.lang, level: i.level, tags: i.tags.slice(0, 8), aiAssisted: i.aiAssisted, created: new Date().toISOString(), sha256: await sha(body) } };
}

export interface ImportReport { pack: ProjectPack; warnings: string[] }
// Import sûr : jamais d'exécution ; les programmes embarqués sont signalés, pas lancés.
export async function readPack(text: string): Promise<ImportReport> {
  const p = JSON.parse(text) as ProjectPack;
  if (p?.kind !== 'em-project' || p.v !== 1) throw new Error('pack invalide');
  parseDez(JSON.stringify(p.circuit));
  const warnings: string[] = [];
  if (await sha(JSON.stringify({ circuit: p.circuit, readme: p.readme })) !== p.meta.sha256) warnings.push('Le contenu a été modifié depuis la publication.');
  if (p.circuit.parts.some(x => x.props?.code || x.props?.py)) warnings.push('Contient un programme (Arduino ou MicroPython) : relisez-le avant de le téléverser.');
  if (p.circuit.parts.some(x => x.props?.fw)) warnings.push("Contient un fichier compilé, impossible à relire : ne l'envoyez sur une carte que si vous faites confiance à l'auteur.");
  if (p.meta.aiAssisted) warnings.push("Créé avec l'aide d'une IA : vérifiez valeurs et sécurité avant montage.");
  return { pack: p, warnings };
}
