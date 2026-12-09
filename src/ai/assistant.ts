// Assistant IA : aide + création de circuits. Optionnel, chargé à la demande.
// Clé API : saisie par l'utilisateur, gardée dans localStorage de l'appareil, jamais dans un projet ni un pack publié.
import { addPart, connect, type Circuit } from '../core/circuit';

export type Provider = 'anthropic' | 'custom' | 'offline';
export interface AiSettings { provider: Provider; key?: string; model?: string; endpoint?: string }
export interface Msg { role: 'user' | 'assistant'; content: unknown }

const SK = 'electronmouvement.ai';
export const loadSettings = (): AiSettings => {
  try { return JSON.parse(localStorage.getItem(SK) ?? '') as AiSettings; } catch { return { provider: 'offline' }; }
};
export const saveSettings = (s: AiSettings) => { try { localStorage.setItem(SK, JSON.stringify(s)); } catch { /* stockage indisponible */ } };

// ---------- Outils exposés au modèle (même vocabulaire que le futur serveur MCP) ----------
export const TOOLS = [
  { name: 'add_part', description: 'Ajoute une pièce (resistor, led, battery, capacitor, ...).',
    input_schema: { type: 'object', properties: { type: { type: 'string' }, label: { type: 'string' }, props: { type: 'object', additionalProperties: { type: 'string' } } }, required: ['type', 'label'] } },
  { name: 'connect', description: 'Relie deux broches, format "R1.1" et "LED1.A".',
    input_schema: { type: 'object', properties: { a: { type: 'string' }, b: { type: 'string' } }, required: ['a', 'b'] } },
  { name: 'review', description: 'Vérifie le circuit et renvoie les problèmes détectés.', input_schema: { type: 'object', properties: {} } },
];

export function runTool(c: Circuit, name: string, input: Record<string, any>): { circuit: Circuit; result: string } {
  try {
    if (name === 'add_part') {
      if (c.parts.length >= 200) return { circuit: c, result: 'limite de 200 pièces atteinte' };
      const n = c.parts.length;
      return { circuit: addPart(c, String(input.type), String(input.label), input.props ?? {}, [(n % 6) * 400, Math.floor(n / 6) * 400]), result: 'ok' };
    }
    if (name === 'connect') return { circuit: connect(c, String(input.a), String(input.b)), result: 'ok' };
    if (name === 'review') return { circuit: c, result: review(c).join('\n') || 'aucun problème détecté' };
  } catch (e) { return { circuit: c, result: 'erreur: ' + (e as Error).message }; }
  return { circuit: c, result: 'outil inconnu' };
}

// ---------- Aide hors-ligne (aucune IA, aucune donnée) ----------
export const ledResistor = (vs: number, vf = 2, ma = 10) => Math.ceil(((vs - vf) / (ma / 1000)) / 10) * 10; // arrondi à 10 Ω supérieur
export function review(c: Circuit): string[] {
  const out: string[] = [];
  const leds = c.parts.filter(p => p.type === 'led');
  const hasR = c.parts.some(p => p.type === 'resistor');
  if (leds.length && !hasR) out.push('LED sans résistance en série : risque de destruction. Ajoutez R = (Vs − Vf) / I, ex. ' + ledResistor(9) + ' Ω pour 9 V.');
  const linked = new Set(c.wires.flatMap(w => [w.from?.part, w.to?.part]));
  c.parts.filter(p => !linked.has(p.id) && !p.type.startsWith('pcb') && p.type !== 'breadboard').forEach(p => out.push(`${p.label} n'est relié à rien.`));
  if (c.parts.length && !c.parts.some(p => ['battery', 'power', 'supply', 'esp32', 'uno', 'pico'].includes(p.type))) out.push("Aucune source d'alimentation.");
  return out;
}

// ---------- Boucle agent ----------
const SYSTEM = "Tu es l'assistant de Électron Mouvement, atelier d'électronique pour apprenants (souvent hors-ligne, matériel de récupération). Réponds dans la langue de l'utilisateur, simplement. Pour créer ou modifier un circuit, utilise les outils. Termine par `review`. Signale tout risque (tension, courant, chaleur, secteur 230 V : refuse d'aider à construire des montages secteur sans supervision).";

export async function ask(settings: AiSettings, circuit: Circuit, prompt: string, lang = 'fr', signal?: AbortSignal): Promise<{ text: string; circuit: Circuit }> {
  if (settings.provider === 'offline' || !settings.key && settings.provider === 'anthropic') {
    const tips = review(circuit);
    return { circuit, text: tips.length ? tips.join('\n') : "Mode hors-ligne : seules les vérifications de base sont disponibles. Ajoutez une clé dans Réglages ▸ IA pour l'assistant complet." };
  }
  const url = settings.provider === 'custom' && settings.endpoint ? settings.endpoint : 'https://api.anthropic.com/v1/messages';
  const model = settings.model || 'claude-haiku-5-5';
  const messages: Msg[] = [{ role: 'user', content: `[langue:${lang}] Circuit actuel (JSON): ${JSON.stringify({ parts: circuit.parts.map(p => ({ label: p.label, type: p.type, props: p.props })), wires: circuit.wires.map(w => [w.from, w.to]) })}\n\nDemande: ${prompt}` }];
  let c = circuit, text = '';
  for (let i = 0; i < 8; i++) { // plafond d'itérations
    const r = await fetch(url, {
      method: 'POST', signal,
      headers: { 'content-type': 'application/json', 'x-api-key': settings.key ?? '', 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({ model, max_tokens: 1024, system: SYSTEM, tools: TOOLS, messages }),
    });
    if (!r.ok) throw new Error('IA ' + r.status);
    const data = await r.json() as { content: any[]; stop_reason: string };
    messages.push({ role: 'assistant', content: data.content });
    text += data.content.filter(b => b.type === 'text').map(b => b.text).join('');
    const uses = data.content.filter(b => b.type === 'tool_use');
    if (!uses.length) break;
    const results = uses.map(u => { const o = runTool(c, u.name, u.input); c = o.circuit; return { type: 'tool_result', tool_use_id: u.id, content: o.result }; });
    messages.push({ role: 'user', content: results });
  }
  return { text, circuit: c };
}
