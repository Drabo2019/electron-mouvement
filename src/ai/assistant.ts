// Assistant IA : aide + création de circuits. Optionnel, chargé à la demande.
// Clé API : saisie par l'utilisateur, gardée dans localStorage de l'appareil, jamais dans un projet ni un pack publié.
import { BOARDS } from '../core/boards';
import { addPart, connect, type Circuit } from '../core/circuit';
import { LIB, spot } from '../core/library';
import { boardParts, codeOf, compileFor, isPython } from '../core/mcu';

export type Provider = 'anthropic' | 'custom' | 'offline';
export interface AiSettings { provider: Provider; key?: string; model?: string; endpoint?: string }
export interface Msg { role: 'user' | 'assistant'; content: unknown }

const SK = 'electronmouvement.ai';
export const loadSettings = (): AiSettings => {
  try { return JSON.parse(localStorage.getItem(SK) ?? '') as AiSettings; } catch { return { provider: 'offline' }; }
};
export const saveSettings = (s: AiSettings) => { try { localStorage.setItem(SK, JSON.stringify(s)); } catch { /* stockage indisponible */ } };

// ---------- Outils exposés au modèle (même vocabulaire que le futur serveur MCP) ----------
const PINS = Object.values(LIB).map(d => `${d.type}(${Object.keys(d.pins).join(',')})`).join(' ');
export const TOOLS = [
  { name: 'add_part', description: `Ajoute une pièce. Types et noms de broches : ${PINS}`,
    input_schema: { type: 'object', properties: { type: { type: 'string' }, label: { type: 'string' }, props: { type: 'object', additionalProperties: { type: 'string' } } }, required: ['type', 'label'] } },
  { name: 'connect', description: 'Relie deux broches, format "R1.1" et "LED1.A".',
    input_schema: { type: 'object', properties: { a: { type: 'string' }, b: { type: 'string' } }, required: ['a', 'b'] } },
  { name: 'write_code', description: "Remplace le programme d'une carte. Le programme est compilé : en cas d'erreur il n'est pas enregistré, corrige et recommence.",
    input_schema: { type: 'object', properties: { board: { type: 'string', description: 'étiquette de la carte, ex. ESP1' }, language: { type: 'string', enum: ['cpp', 'py'] }, code: { type: 'string' } }, required: ['board', 'language', 'code'] } },
  { name: 'review', description: 'Vérifie le circuit et renvoie les problèmes détectés.', input_schema: { type: 'object', properties: {} } },
];

export function runTool(c: Circuit, name: string, input: Record<string, any>): { circuit: Circuit; result: string } {
  const fail = (why: string) => ({ circuit: c, result: 'erreur: ' + why });
  try {
    if (name === 'add_part') {
      if (c.parts.length >= 200) return { circuit: c, result: 'limite de 200 pièces atteinte' };
      const type = String(input.type), label = String(input.label), d = Object.hasOwn(LIB, type) ? LIB[type] : undefined;
      if (!d) return fail(`type inconnu « ${type} ». Types : ${Object.keys(LIB).join(', ')}`);
      if (label.includes('.') || c.parts.some(p => p.label === label)) return fail(`étiquette « ${label} » déjà prise ou invalide`);
      return { circuit: addPart(c, type, label, { ...(d.prop ? { [d.prop]: d.def } : {}), ...input.props }, spot(c, type)), result: 'ok' };
    }
    if (name === 'connect') {
      for (const ref of [String(input.a), String(input.b)]) {
        const [label, pin] = ref.split('.'); const p = c.parts.find(x => x.label === label); const d = p && LIB[p.type];
        if (d && !Object.hasOwn(d.pins, pin ?? '')) return fail(`pin inconnue: ${ref}. Broches de ${label} : ${Object.keys(d.pins).join(', ')}`);
      }
      return { circuit: connect(c, String(input.a), String(input.b)), result: 'ok' };
    }
    if (name === 'write_code') {
      const board = boardParts(c).find(p => p.label === input.board);
      if (!board) return fail(`aucune carte « ${input.board} »`);
      const py = input.language === 'py';
      if (py && !BOARDS[board.type].py) return fail(`${BOARDS[board.type].name} n'accepte pas MicroPython`);
      const next = { ...board, props: { ...board.props, lang: py ? 'py' : 'cpp', [py ? 'py' : 'code']: String(input.code), ...(py ? {} : { fw: '', fwName: '', fwId: '' }) } };
      compileFor(next); // lève une erreur avec sa ligne : rien n'est enregistré
      return { circuit: { ...c, parts: c.parts.map(p => p.id === board.id ? next : p) }, result: BOARDS[board.type].noSim ? 'ok, programme enregistré sans vérification (cette carte n\'est pas simulée)' : 'ok, programme enregistré' };
    }
    if (name === 'review') return { circuit: c, result: review(c).join('\n') || 'aucun problème détecté' };
  } catch (e) { return fail((e as Error).message); }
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
  if (c.parts.length && !c.parts.some(p => ['battery', 'power', 'supply', 'esp32', 'uno', 'pico', 'stm32', 'pic'].includes(p.type))) out.push("Aucune source d'alimentation.");
  return out;
}

// ---------- Boucle agent ----------
const SYSTEM = [
  "Tu es l'assistant de Électron Mouvement, atelier d'électronique pour apprenants (souvent hors-ligne, matériel de récupération). Réponds dans la langue de l'utilisateur, simplement, en texte brut sans Markdown.",
  "Pour créer ou modifier un circuit ou un programme, utilise les outils. Après une modification, termine par `review`.",
  "Câblage : résistance en série avec chaque LED, résistance de tirage sur les boutons (ou INPUT_PULLUP) et les bases de transistor, diode de roue libre sur les charges inductives, condensateur de découplage près des circuits intégrés et 100 µF près d'un servomoteur. Ne tire jamais le courant d'un moteur ou d'un relais d'une broche de carte. Explique en une phrase l'intérêt CEM de ce que tu ajoutes.",
  "Le simulateur ne comprend qu'une partie des langages. C++ Arduino : variables, tableaux, fonctions, if/for/while/do, #define simple, pinMode, digitalWrite, digitalRead, analogRead, analogWrite, tone, noTone, delay, millis, map, constrain, random, Serial.print/println, bibliothèque Servo ; pas de switch, struct, classes, pointeurs, autres bibliothèques ni interruptions. MicroPython (ESP32 et Pico) : variables, listes, tuples, f-strings, if/while/for, fonctions, global, modules machine (Pin, PWM, ADC), time, random ; pas de classes, dictionnaires, compréhensions, tranches ni interruptions.",
  "STM32 Blue Pill : C++ Arduino (STM32duino), broches PA0, PB1… ; la LED PC13 s'allume à LOW ; pas de MicroPython ici. PIC16F877A : C pour XC8 avec language cpp, non simulé ni vérifié, dis-le.",
  "Signale tout risque (tension, courant, chaleur, secteur 230 V : refuse d'aider à construire des montages secteur sans supervision).",
].join(' ');

// Résumé envoyé au modèle : pièces, valeurs, liaisons et programmes, pas le fichier complet.
export function summary(c: Circuit) {
  const label = (id?: number) => c.parts.find(p => p.id === id)?.label;
  return JSON.stringify({
    parts: c.parts.map(({ label, type, props: { code, py, fw, html, ...props } }) => ({ label, type, props })),
    wires: c.wires.filter(w => w.view === 'schematic' && w.from && w.to).map(w => [`${label(w.from!.part)}.${w.from!.pin}`, `${label(w.to!.part)}.${w.to!.pin}`]),
    programs: boardParts(c).map(p => ({ board: p.label, language: isPython(p) ? 'py' : 'cpp', code: codeOf(p) })),
  });
}

export const isOffline = (s: AiSettings) => s.provider === 'offline' || !s.key && s.provider === 'anthropic';

// readOnly : le modèle répond sans outils (explication), le montage ne peut pas changer.
export async function ask(settings: AiSettings, circuit: Circuit, prompt: string, lang = 'fr', signal?: AbortSignal, readOnly = false): Promise<{ text: string; circuit: Circuit }> {
  if (isOffline(settings)) {
    const tips = review(circuit);
    return { circuit, text: tips.length ? tips.join('\n') : "Mode hors-ligne : seules les vérifications de base sont disponibles. Ajoutez une clé dans Réglages ▸ IA pour l'assistant complet." };
  }
  const url = settings.provider === 'custom' && settings.endpoint ? settings.endpoint : 'https://api.anthropic.com/v1/messages';
  const model = settings.model || 'claude-haiku-5-5';
  const messages: Msg[] = [{ role: 'user', content: `[langue:${lang}] Montage actuel (JSON): ${summary(circuit)}\n\nDemande: ${prompt}` }];
  let c = circuit; const text: string[] = [];
  for (let i = 0; i < 8; i++) { // plafond d'itérations
    const r = await fetch(url, {
      method: 'POST', signal,
      headers: { 'content-type': 'application/json', 'x-api-key': settings.key ?? '', 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({ model, max_tokens: 16000, system: SYSTEM, ...(readOnly ? {} : { tools: TOOLS }), messages }),
    });
    if (!r.ok) throw new Error('IA ' + r.status);
    const data = await r.json() as { content: any[]; stop_reason: string };
    if (data.stop_reason === 'refusal') throw new Error("L'IA a refusé cette demande.");
    messages.push({ role: 'assistant', content: data.content });
    text.push(...data.content.filter(b => b.type === 'text').map(b => b.text));
    // réponse coupée : un appel d'outil incomplet ne doit pas être exécuté
    if (data.stop_reason === 'max_tokens') { text.push('⚠ Réponse coupée : demandez quelque chose de plus court.'); break; }
    const uses = data.content.filter(b => b.type === 'tool_use');
    if (!uses.length || readOnly) break;
    const results = uses.map(u => { const o = runTool(c, u.name, u.input); c = o.circuit; return { type: 'tool_result', tool_use_id: u.id, content: o.result }; });
    messages.push({ role: 'user', content: results });
  }
  return { text: text.join('\n').trim(), circuit: c };
}
