// Assistant IA : aide + création de circuits. Optionnel, chargé à la demande.
// Clé API : saisie par l'utilisateur, gardée dans localStorage de l'appareil, jamais dans un projet ni un pack publié.
import { BOARDS } from '../core/boards';
import { addPart, connect, type Circuit } from '../core/circuit';
import { LIB, spot } from '../core/library';
import { boardParts, codeOf, compileFor, isPython } from '../core/mcu';

// Trois façons d'avoir une IA : sans clé (compte OpenRouter, modèle sur l'ordinateur, ou copier-coller avec son compte habituel) et avec clé.
// Un abonnement Claude, ChatGPT, etc. ne peut pas être branché directement ici (règles des services) : le mode « chat » le permet par copier-coller.
export type Provider = 'offline' | 'openrouter' | 'chat' | 'ollama' | 'anthropic' | 'openai' | 'deepseek' | 'kimi' | 'gemini' | 'mistral' | 'custom';
export interface Cfg { key?: string; model?: string; endpoint?: string; ok?: boolean } // ok : accord d'envoi à ce service
export interface AiSettings { provider: Provider; by: Partial<Record<Provider, Cfg>> } // une clé par service : jamais envoyée à un autre
export interface Msg { role: string; content?: unknown; [k: string]: unknown }

export const SERVICES: Record<Provider, { name: string; url?: string; keys?: string; model?: string; prefer?: RegExp }> = {
  offline: { name: '' },
  openrouter: { name: 'OpenRouter', url: 'https://openrouter.ai/api/v1', keys: 'https://openrouter.ai/settings/keys', model: 'openrouter/free' },
  chat: { name: '' },
  ollama: { name: 'Ollama', url: 'http://localhost:11434/v1' },
  anthropic: { name: 'Anthropic (Claude)', url: 'https://api.anthropic.com/v1', keys: 'https://platform.claude.com/settings/keys', model: 'claude-haiku-5-5' },
  openai: { name: 'OpenAI (ChatGPT)', url: 'https://api.openai.com/v1', keys: 'https://platform.openai.com/api-keys', prefer: /^gpt-.*mini/ },
  deepseek: { name: 'DeepSeek', url: 'https://api.deepseek.com', keys: 'https://platform.deepseek.com/api_keys', prefer: /flash|chat/ },
  kimi: { name: 'Kimi (Moonshot)', url: 'https://api.moonshot.ai/v1', keys: 'https://platform.moonshot.ai/console/api-keys', prefer: /^kimi/ },
  gemini: { name: 'Google Gemini', url: 'https://generativelanguage.googleapis.com/v1beta/openai', keys: 'https://aistudio.google.com/apikey', prefer: /gemini.*flash/ },
  mistral: { name: 'Mistral', url: 'https://api.mistral.ai/v1', keys: 'https://console.mistral.ai/api-keys', prefer: /small-latest/ },
  custom: { name: 'API compatible Anthropic' },
};
export const NO_KEY: Provider[] = ['openrouter', 'chat', 'ollama'];

const SK = 'electronmouvement.ai';
export const loadSettings = (): AiSettings => {
  try {
    const s = JSON.parse(localStorage.getItem(SK) ?? '') as AiSettings & Cfg;
    const provider = Object.hasOwn(SERVICES, s.provider) ? s.provider : 'offline';
    if (s.by) return { provider, by: s.by };
    const { key, model, endpoint } = s; // ancien format (une seule clé)
    return { provider, by: { [provider]: { key, model, endpoint, ok: !!key } } };
  } catch { return { provider: 'offline', by: {} }; }
};
export const saveSettings = (s: AiSettings) => { try { localStorage.setItem(SK, JSON.stringify(s)); } catch { /* stockage indisponible */ } };
export const cfg = (s: AiSettings): Cfg => s.by?.[s.provider] ?? {};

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
  // broche de signal câblée mais programme d'exemple intact : la simulation ne ferait rien
  for (const p of boardParts(c)) {
    const b = BOARDS[p.type], led = [b.led, 'D' + b.led, 'GP' + b.led].map(String);
    const wired = c.wires.flatMap(w => [w.from, w.to]).some(e => e?.part === p.id && /^(D|GP|P[ABC])\d/.test(e.pin) && !led.includes(e.pin));
    if (wired && !b.noSim && codeOf(p) === (isPython(p) ? b.py : b.code)) out.push(`${p.label} : des broches sont câblées mais le programme n'est pas écrit, la simulation ne fera rien.`);
  }
  if (c.parts.length && !c.parts.some(p => ['battery', 'power', 'supply', 'esp32', 'uno', 'pico', 'stm32', 'pic'].includes(p.type))) out.push("Aucune source d'alimentation.");
  return out;
}

// ---------- Boucle agent ----------
const SYSTEM = [
  "Tu es l'assistant de Électron Mouvement, atelier d'électronique pour apprenants (souvent hors-ligne, matériel de récupération). Réponds dans la langue de l'utilisateur, simplement, en texte brut sans Markdown.",
  "Pour créer ou modifier un circuit ou un programme, utilise les outils. Dès qu'une carte est câblée, écris son programme avec `write_code`, sinon rien ne fonctionne à la simulation. N'appelle pas un montage d'un nom qu'il ne mérite pas : dis ce qui est simplifié. Après une modification, termine par `review`.",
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

// Vrai quand aucun appel automatique n'est possible : hors-ligne, copier-coller, clé ou accord manquant.
export function isOffline(s: AiSettings) {
  const p = s.provider, c = cfg(s);
  if (p === 'offline' || p === 'chat') return true;
  if (p === 'ollama') return false;
  return !c.ok || !c.key && p !== 'custom';
}

export async function listModels(s: AiSettings): Promise<string[]> {
  const c = cfg(s);
  const r = await fetch(`${SERVICES[s.provider].url}/models`, { headers: c.key ? { authorization: 'Bearer ' + c.key } : {} });
  if (!r.ok) throw new Error('IA ' + r.status);
  return ((await r.json()) as { data: { id: string }[] }).data.map(m => m.id.replace(/^models\//, '')).filter(id => !/embed|whisper|tts|image|audio|moderation|dall|rerank|ocr/i.test(id)).sort().reverse();
}

const question = (circuit: Circuit, prompt: string, lang: string) => `[langue:${lang}] Montage actuel (JSON): ${summary(circuit)}\n\nDemande: ${prompt}`;

// Mode copier-coller : la personne colle cette question dans son propre assistant (avec son compte), puis recolle la réponse.
export const chatPrompt = (circuit: Circuit, prompt: string, lang: string) => [
  SYSTEM,
  "Ici tu n'as pas d'outils à appeler. Réponds avec une explication courte, puis, seulement si le montage ou un programme doit changer, un unique bloc ```json de la forme {\"actions\":[{\"tool\":\"add_part\",\"input\":{}}]} avec ces outils : " + JSON.stringify(TOOLS),
  question(circuit, prompt, lang),
].join('\n\n');

export function applyAnswer(circuit: Circuit, answer: string): { text: string; circuit: Circuit; errors: string[] } {
  const block = /```(?:json)?\s*(\{[\s\S]*?\})\s*```/.exec(answer)?.[1] ?? /\{\s*"actions"[\s\S]*\}/.exec(answer)?.[0];
  let c = circuit, actions: { tool?: string; input?: Record<string, any> }[] = [];
  const errors: string[] = [];
  if (block) try { const a = JSON.parse(block).actions; if (Array.isArray(a)) actions = a; } catch (e) { errors.push((e as Error).message); }
  for (const a of actions.slice(0, 300)) {
    const o = runTool(c, String(a?.tool), a?.input ?? {}); c = o.circuit;
    if (o.result.startsWith('erreur') || o.result === 'outil inconnu') errors.push(o.result);
  }
  return { circuit: c, errors, text: (block ? answer.replace(block, '').replace(/```(json)?\s*```/g, '') : answer).trim() };
}

// readOnly : le modèle répond sans outils (explication), le montage ne peut pas changer.
export async function ask(settings: AiSettings, circuit: Circuit, prompt: string, lang = 'fr', signal?: AbortSignal, readOnly = false): Promise<{ text: string; circuit: Circuit }> {
  if (isOffline(settings)) {
    const tips = review(circuit);
    return { circuit, text: tips.length ? tips.join('\n') : "Mode hors-ligne : seules les vérifications de base sont disponibles. Ajoutez une clé dans Réglages ▸ IA pour l'assistant complet." };
  }
  const p = settings.provider, conf = cfg(settings), svc = SERVICES[p];
  const claude = p === 'anthropic' || p === 'custom'; // format Anthropic ; les autres parlent le format OpenAI
  const url = !claude ? svc.url + '/chat/completions' : p === 'custom' && conf.endpoint ? conf.endpoint : 'https://api.anthropic.com/v1/messages';
  const model = conf.model || (p === 'custom' ? 'claude-haiku-5-5' : svc.model);
  if (!model) throw new Error('MODEL');
  const headers: Record<string, string> = { 'content-type': 'application/json', ...(claude ? { 'x-api-key': conf.key ?? '', 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' } : conf.key ? { authorization: 'Bearer ' + conf.key } : {}) };
  const tools = claude ? TOOLS : TOOLS.map(t => ({ type: 'function', function: { name: t.name, description: t.description, parameters: t.input_schema } }));
  const messages: Msg[] = [...(claude ? [] : [{ role: 'system', content: SYSTEM }]), { role: 'user', content: question(circuit, prompt, lang) }];
  let c = circuit; const text: string[] = [];
  const cut = '⚠ Réponse coupée : demandez quelque chose de plus court.';
  for (let i = 0; i < 8; i++) { // plafond d'itérations
    const r = await fetch(url, { method: 'POST', signal, headers, body: JSON.stringify({ model, ...(claude ? { max_tokens: 16000, system: SYSTEM } : {}), ...(readOnly ? {} : { tools }), messages }) });
    if (!r.ok) throw new Error('IA ' + r.status);
    const data = await r.json() as any;
    let uses: { id: string; name: string; input: any }[];
    if (claude) {
      if (data.stop_reason === 'refusal') throw new Error("L'IA a refusé cette demande.");
      messages.push({ role: 'assistant', content: data.content });
      text.push(...data.content.filter((b: any) => b.type === 'text').map((b: any) => b.text));
      // réponse coupée : un appel d'outil incomplet ne doit pas être exécuté
      if (data.stop_reason === 'max_tokens') { text.push(cut); break; }
      uses = data.content.filter((b: any) => b.type === 'tool_use');
    } else {
      const choice = data.choices?.[0]; if (!choice) throw new Error('IA ' + r.status);
      const m = choice.message; messages.push(m);
      if (m.content) text.push(m.content);
      if (choice.finish_reason === 'length') { text.push(cut); break; }
      uses = (m.tool_calls ?? []).map((u: any) => { let input; try { input = JSON.parse(u.function.arguments || '{}'); } catch { input = null; } return { id: u.id, name: u.function.name, input }; });
    }
    if (!uses.length || readOnly) break;
    const results = uses.map(u => { const o = u.input ? runTool(c, u.name, u.input) : { circuit: c, result: 'erreur: arguments illisibles' }; c = o.circuit; return { id: u.id, content: o.result }; });
    if (claude) messages.push({ role: 'user', content: results.map(x => ({ type: 'tool_result', tool_use_id: x.id, content: x.content })) });
    else messages.push(...results.map(x => ({ role: 'tool', tool_call_id: x.id, content: x.content })));
  }
  return { text: text.join('\n').trim(), circuit: c };
}
