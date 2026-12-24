// Interprète d'un sous-ensemble du C++ Arduino, pour piloter les broches du simulateur.
// Sûreté : le texte du programme n'est jamais évalué comme du JavaScript (aucun eval) ; les noms sont cherchés dans des Map,
// les indices de tableau sont des entiers vérifiés. Un programme importé ne peut donc agir que sur les broches et le moniteur série.

import { trErr } from './errLang';
import { CONSTANTS, HEADERS, LIBS, type Device, type Obj, type Query, type Screen } from './sensorlibs';
export class SketchError extends Error { constructor(public line: number, message: string) { const m = `Ligne ${line} : ${message}`; super(trErr ? trErr(m) : m); } }
export interface Hardware { pinMode(pin: number, mode: number): void; write(pin: number, value: number): void; read(pin: number): number; print(text: string): void; millis(): number;
  analogRead(pin: number): number /* -1 : pas d'entrée analogique */; analogWrite(pin: number, value: number): void; tone(pin: number, hz: number, ms: number): void; noTone(pin: number): void; servo(pin: number, deg: number): void /* -1 : détaché */;
  pwm(pin: number, duty: number /* 0 à 1 */, hz: number): void /* MicroPython : PWM à fréquence choisie */
  device?(q: Query): Device | undefined; show?(id: number, s: Screen): void; pulseIn?(pin: number): number /* µs, 0 : pas d'écho */ }
export interface Options { intBits?: 16 | 32; constants?: Record<string, number>; pinName?: (pin: number) => string }

// ---------- Mots ----------
interface Tok { k: 'num' | 'str' | 'chr' | 'id' | 'op' | 'end'; v: string; line: number }
const OPS = ['<<=', '>>=', '++', '--', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '==', '!=', '<=', '>=', '&&', '||', '<<', '>>', '->', '::', '+', '-', '*', '/', '%', '=', '<', '>', '!', '&', '|', '^', '~', '?', ':', ';', ',', '.', '(', ')', '[', ']', '{', '}'];
const ESC: Record<string, string> = { n: '\n', t: '\t', r: '\r', '0': '\0', '\\': '\\', '"': '"', "'": "'" };

function lex(src: string): Tok[] {
  const out: Tok[] = []; const defines = new Map<string, Tok[]>(); let i = 0, line = 1;
  const re = /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|(0[xX][0-9a-fA-F]+|0[bB][01]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)[uUlLfF]*|"((?:\\.|[^"\\\n])*)"|'(\\.|[^'\\\n])'|([A-Za-z_]\w*)|#[^\n]*/y;
  const unescape = (s: string) => s.replace(/\\(.)/g, (_, c) => ESC[c] ?? c);
  const push = (t: Tok) => {
    const d = t.k === 'id' ? defines.get(t.v) : undefined;
    if (d) out.push(...d.map(x => ({ ...x, line: t.line }))); else out.push(t);
    if (out.length > 20000) throw new SketchError(t.line, 'programme trop long.');
  };
  while (i < src.length) {
    re.lastIndex = i; const m = re.exec(src);
    if (m) {
      const s = m[0];
      if (m[1] !== undefined) push({ k: 'num', v: /[fF]$/.test(s) && !/^0[xX]/.test(s) && !m[1].includes('.') ? m[1] + '.' : m[1], line });
      else if (m[2] !== undefined) push({ k: 'str', v: unescape(m[2]), line });
      else if (m[3] !== undefined) push({ k: 'chr', v: unescape(m[3]), line });
      else if (m[4] !== undefined) push({ k: 'id', v: m[4], line });
      else if (s[0] === '#') {
        const def = /^#\s*define\s+([A-Za-z_]\w*)(\()?\s*(.*)$/.exec(s.replace(/\/\/.*|\/\*.*?\*\//g, '').trim());
        if (def) {
          if (def[2]) throw new SketchError(line, 'les macros avec paramètres ne sont pas encore prises en charge.');
          const body = lex(def[3]).slice(0, -1).flatMap(t => (t.k === 'id' && defines.get(t.v)) || [t]);
          defines.set(def[1], body);
        } else if (!HEADERS.has(/^#\s*include\s*[<"]([^>"]+)[>"]/.exec(s)?.[1] ?? '')) throw new SketchError(line, 'bibliothèque non prise en charge. Disponibles : Servo, Wire et celles des modules capteurs et afficheurs.');
      }
      line += s.split('\n').length - 1; i += s.length; continue;
    }
    const op = OPS.find(o => src.startsWith(o, i));
    if (!op) throw new SketchError(line, `caractère inattendu « ${src[i]} ».`);
    push({ k: 'op', v: op, line }); i += op.length;
  }
  out.push({ k: 'end', v: '', line }); return out;
}

// ---------- Valeurs et exécution ----------
type T = 'int' | 'long' | 'byte' | 'word' | 'float' | 'bool' | 'char' | 'String' | 'void';
type V = number | string;
interface Box { t: T; v: V | Box[]; const?: boolean }
type Scope = Map<string, Box>;
type Gen<R> = Generator<number, R, void>; // les nombres produits sont des attentes en millisecondes
interface Ctx { scopes: Scope[]; depth: number }
type Expr = { t: T; array?: boolean; run: (c: Ctx) => Gen<V>; ref?: (c: Ctx) => Gen<Box> };
type Flow = { f: 'break' | 'continue' } | { f: 'return'; v: V } | null;
type Stmt = (c: Ctx) => Gen<Flow>;
interface Fn { t: T; params: { name: string; t: T }[]; body: Stmt | null; line: number }

const TYPES = new Map<string, T>([['void', 'void'], ['int', 'int'], ['short', 'int'], ['long', 'long'], ['byte', 'byte'], ['uint8_t', 'byte'], ['int8_t', 'int'], ['int16_t', 'int'], ['uint16_t', 'word'], ['word', 'word'], ['int32_t', 'long'], ['uint32_t', 'long'], ['size_t', 'word'],
  ['float', 'float'], ['double', 'float'], ['bool', 'bool'], ['boolean', 'bool'], ['char', 'char'], ['String', 'String']]);
const MODIFIERS = new Set(['const', 'static', 'volatile', 'unsigned', 'signed']);
const PREC: Record<string, number> = { '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7, '<<': 8, '>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };
const UNSUPPORTED = new Set(['switch', 'class', 'struct', 'enum', 'goto', 'new', 'delete', 'template', 'typedef', 'union', 'namespace']);

export function compile(source: string, opt: Options = {}): (hw: Hardware) => Gen<void> {
  const toks = lex(source); let at = 0;
  const peek = (n = 0) => toks[Math.min(at + n, toks.length - 1)];
  const next = () => toks[Math.min(at++, toks.length - 1)];
  const is = (v: string) => peek().k === 'op' && peek().v === v;
  const eat = (v: string) => is(v) && !!next();
  const need = (v: string) => { if (!eat(v)) { const prev = toks[at - 1]; throw new SketchError(v === ';' && prev ? prev.line : peek().line, `« ${v} » attendu${peek().v ? ` avant « ${peek().v} »` : ''}.`); } };
  const ident = () => { const t = next(); if (t.k !== 'id') throw new SketchError(t.line, 'un nom est attendu.'); return t.v; };

  const intBits = opt.intBits ?? 32;
  const cast = (t: T, v: V, line: number): V => {
    if (t === 'String') return String(v).slice(0, 4000);
    if (typeof v === 'string') { if (t === 'char' && v.length === 1) return v.charCodeAt(0); throw new SketchError(line, 'un texte ne peut pas être utilisé comme nombre.'); }
    if (t === 'float') return v;
    if (t === 'bool') return v ? 1 : 0;
    const n = Number.isFinite(v) ? Math.trunc(v) : 0;
    if (t === 'byte') return n & 255; if (t === 'word') return n & 65535; if (t === 'char') return (n << 24) >> 24;
    return t === 'int' && intBits === 16 ? (n << 16) >> 16 : n | 0;
  };
  const text = (t: T, v: V, digits = 2) => t === 'char' ? String.fromCharCode(v as number) : t === 'float' ? (v as number).toFixed(Math.max(0, Math.min(8, digits))) : String(v);

  // État de l'exécution, relié à chaque lancement
  let hw!: Hardware; const globals: Scope = new Map(); const statics = new Map<object, Box>(); const fns = new Map<string, Fn>();
  let ops = 0;
  function* tick(): Gen<void> { if (++ops >= 400) { ops = 0; yield 1; } } // une boucle sans delay() ne bloque jamais la page
  const lookup = (c: Ctx, name: string): Box | undefined => { for (let i = c.scopes.length - 1; i >= 0; i--) { const b = c.scopes[i].get(name); if (b) return b; } return globals.get(name); };

  const constants = new Map<string, number>(Object.entries({ HIGH: 1, LOW: 0, INPUT: 0, OUTPUT: 1, INPUT_PULLUP: 2, true: 1, false: 0, PI: Math.PI, DEC: 10, HEX: 16, BIN: 2, ...CONSTANTS, ...opt.constants }));
  const declared: Map<string, { t: T; array: boolean }>[] = [new Map()]; // types connus à la compilation
  const typeOf = (name: string) => { for (let i = declared.length - 1; i >= 0; i--) { const d = declared[i].get(name); if (d) return d; } };
  const scoped = <R,>(f: () => R): R => { declared.push(new Map()); try { return f(); } finally { declared.pop(); } };

  const lit = (t: T, v: V): Expr => ({ t, run: function* () { return v; } });
  const arith = (op: string, a: Expr, b: Expr, line: number): Expr => {
    const str = a.t === 'String' || b.t === 'String';
    if (str && !['+', '==', '!='].includes(op)) throw new SketchError(line, `opération « ${op} » impossible sur un texte.`);
    const t: T = str ? (op === '+' ? 'String' : 'bool') : ['==', '!=', '<', '>', '<=', '>=', '&&', '||'].includes(op) ? 'bool' : a.t === 'float' || b.t === 'float' ? 'float' : a.t === 'long' || b.t === 'long' ? 'long' : 'int';
    if (t === 'float' && ['&', '|', '^', '<<', '>>', '%'].includes(op)) throw new SketchError(line, `« ${op} » demande des nombres entiers.`);
    return { t, run: function* (c) {
      const x = yield* a.run(c);
      if (op === '&&') return x && (yield* b.run(c)) ? 1 : 0;
      if (op === '||') return x || (yield* b.run(c)) ? 1 : 0;
      const y = yield* b.run(c);
      if (str) { const l = text(a.t, x), r = text(b.t, y); return op === '+' ? cast('String', l + r, line) : (l === r) === (op === '==') ? 1 : 0; }
      const p = x as number, q = y as number;
      if ((op === '/' || op === '%') && q === 0 && t !== 'float') throw new SketchError(line, 'division par zéro.');
      const r = op === '+' ? p + q : op === '-' ? p - q : op === '*' ? p * q : op === '/' ? p / q : op === '%' ? p % q : op === '&' ? p & q : op === '|' ? p | q : op === '^' ? p ^ q : op === '<<' ? p << q : op === '>>' ? p >> q
        : +(op === '==' ? p === q : op === '!=' ? p !== q : op === '<' ? p < q : op === '>' ? p > q : op === '<=' ? p <= q : p >= q);
      return cast(t, r, line);
    } };
  };

  // Fonctions fournies : [nombre minimal et maximal d'arguments, type, action]
  type Native = [number, number, T, (a: number[], line: number) => number];
  const pin = (n: number, line: number) => { if (!Number.isInteger(n) || n < 0 || n > 64) throw new SketchError(line, `broche ${n} inconnue.`); return n; };
  const natives = new Map<string, Native>([
    ['pinMode', [2, 2, 'void', ([p, m], l) => (hw.pinMode(pin(p, l), m), 0)]],
    ['digitalWrite', [2, 2, 'void', ([p, v], l) => (hw.write(pin(p, l), v ? 1 : 0), 0)]],
    ['digitalRead', [1, 1, 'int', ([p], l) => hw.read(pin(p, l))]],
    ['analogRead', [1, 1, 'int', ([p], l) => { const v = hw.analogRead(pin(p, l)); if (v < 0) throw new SketchError(l, `la broche ${opt.pinName?.(p) ?? p} n'a pas d'entrée analogique.`); return v; }]],
    ['analogWrite', [2, 2, 'void', ([p, v], l) => (hw.analogWrite(pin(p, l), Math.max(0, Math.min(255, Math.trunc(v)))), 0)]],
    ['tone', [2, 3, 'void', ([p, f, d], l) => { if (!(f > 0 && f <= 20000)) throw new SketchError(l, 'tone() : fréquence entre 1 et 20000 Hz.'); hw.tone(pin(p, l), f, d ?? 0); return 0; }]],
    ['noTone', [1, 1, 'void', ([p], l) => (hw.noTone(pin(p, l)), 0)]],
    ['millis', [0, 0, 'long', () => Math.floor(hw.millis()) | 0]],
    ['micros', [0, 0, 'long', () => Math.floor(hw.millis() * 1000) | 0]],
    ['abs', [1, 1, 'float', ([x]) => Math.abs(x)]],
    ['min', [2, 2, 'float', ([x, y]) => Math.min(x, y)]],
    ['max', [2, 2, 'float', ([x, y]) => Math.max(x, y)]],
    ['constrain', [3, 3, 'float', ([x, a, b]) => Math.min(b, Math.max(a, x))]],
    ['map', [5, 5, 'long', ([x, a, b, c, d], l) => { if (a === b) throw new SketchError(l, 'map() : bornes d\'entrée identiques.'); return Math.trunc((x - a) * (d - c) / (b - a) + c); }]],
    ['pulseIn', [2, 3, 'long', ([p], l) => Math.round(hw.pulseIn?.(pin(p, l)) ?? 0)]],
    ['isnan', [1, 1, 'bool', ([x]) => +Number.isNaN(x)]],
    ['random', [1, 2, 'long', ([a, b]) => Math.floor(b === undefined ? Math.random() * a : a + Math.random() * (b - a))]],
  ]);
  const SAME = new Set(['abs', 'min', 'max', 'constrain']); // le type suit celui des arguments

  function call(name: string, args: Expr[], line: number): Expr {
    if (name === 'delay' || name === 'delayMicroseconds') {
      if (args.length !== 1) throw new SketchError(line, `${name}() attend une durée.`);
      const div = name === 'delay' ? 1 : 1000;
      return { t: 'void', run: function* (c) { const ms = +(yield* args[0].run(c)) / div; ops = 0; yield Math.max(0, ms); return 0; } };
    }
    const nat = natives.get(name);
    if (nat) {
      const [lo, hi, t, f] = nat;
      if (args.length < lo || args.length > hi) throw new SketchError(line, `${name}() : nombre d'arguments incorrect.`);
      return { t: SAME.has(name) && args.every(a => a.t !== 'float') ? 'long' : t, run: function* (c) { const v: number[] = []; for (const a of args) v.push(+(yield* a.run(c))); return f(v, line); } };
    }
    const sig = fns.get(name);
    if (!sig) throw new SketchError(line, `fonction « ${name} » inconnue.`);
    if (args.length !== sig.params.length) throw new SketchError(line, `${name}() attend ${sig.params.length} argument(s).`);
    return { t: sig.t, run: function* (c) {
      const frame: Scope = new Map();
      for (let i = 0; i < args.length; i++) { const p = sig.params[i]; frame.set(p.name, { t: p.t, v: cast(p.t, yield* args[i].run(c), line) }); }
      if (c.depth >= 60) throw new SketchError(line, 'trop d\'appels imbriqués (récursion).');
      yield* tick();
      const r = yield* sig.body!({ scopes: [frame], depth: c.depth + 1 });
      return r?.f === 'return' && sig.t !== 'void' ? cast(sig.t, r.v, line) : 0;
    } };
  }

  function serial(method: string, args: Expr[], line: number): Expr {
    if (method === 'begin') return lit('void', 0);
    if (method !== 'print' && method !== 'println') throw new SketchError(line, `Serial.${method}() n'est pas encore pris en charge.`);
    if (args.length > 2) throw new SketchError(line, `Serial.${method}() : trop d'arguments.`);
    return { t: 'void', run: function* (c) {
      let s = '';
      if (args[0]) {
        const v = yield* args[0].run(c); const fmt = args[1] ? +(yield* args[1].run(c)) : undefined; const t = args[0].t;
        s = fmt !== undefined && t !== 'float' && (fmt === 2 || fmt === 16) ? ((v as number) >>> 0).toString(fmt).toUpperCase() : text(t, v, fmt);
      }
      hw.print(method === 'println' ? s + '\n' : s); return 0;
    } };
  }

  // Servomoteurs (bibliothèque Servo) : seules les méthodes de base.
  const servos = new Map<string, { pin: number; deg: number }>();
  function servo(s: { pin: number; deg: number }, method: string, args: Expr[], line: number): Expr {
    const want: Record<string, number[]> = { attach: [1, 3], write: [1], read: [0], attached: [0], detach: [0] };
    if (!Object.hasOwn(want, method)) throw new SketchError(line, `Servo.${method}() n'est pas encore pris en charge.`);
    if (!want[method].includes(args.length)) throw new SketchError(line, `Servo.${method}() : nombre d'arguments incorrect.`);
    return { t: method === 'read' ? 'int' : method === 'attached' ? 'bool' : 'void', run: function* (c) {
      const v = args[0] ? +(yield* args[0].run(c)) : 0;
      if (method === 'read') return s.deg;
      if (method === 'attached') return s.pin < 0 ? 0 : 1;
      if (method === 'detach') { if (s.pin >= 0) hw.servo(s.pin, -1); s.pin = -1; return 0; }
      if (method === 'attach') s.pin = pin(v, line);
      else { if (v >= 544) throw new SketchError(line, 'Servo.write() : donnez un angle de 0 à 180.'); s.deg = Math.max(0, Math.min(180, Math.round(v))); }
      if (s.pin >= 0) hw.servo(s.pin, s.deg);
      return 0;
    } };
  }

  // Objets des bibliothèques de modules : déclarés en haut du programme, construits à chaque lancement.
  const objects = new Map<string, { lib: string; inst: Obj | null }>();
  const builds: ((c: Ctx) => Gen<void>)[] = [];
  let beat = { above: false }; // checkForBeat (heartRate.h) : un battement à chaque montée du signal
  function declareObject(lib: string) {
    const line = peek().line, def = LIBS[lib];
    if (!def.headers.some(h => source.includes(h))) throw new SketchError(line, `ajoutez #include <${def.headers[0]}> en haut du programme.`);
    do {
      const name = ident(); const args: (Expr | string)[] = [];
      const arg = () => { eat('&'); const t = peek(); if (t.k === 'id' && objects.has(t.v)) { next(); return t.v; } return expr(); };
      const list_ = () => { if (!eat(')')) { do args.push(arg()); while (eat(',')); need(')'); } };
      if (eat('(')) list_(); else if (eat('=')) { if (ident() !== lib) throw new SketchError(line, `« ${lib} » attendu après « = ».`); need('('); list_(); }
      if (args.length < def.args[0] || args.length > def.args[1]) throw new SketchError(line, `${lib} : nombre d'arguments incorrect.`);
      const o = { lib, inst: null as Obj | null }; objects.set(name, o);
      builds.push(function* (c) {
        const v: V[] = []; for (const a of args) v.push(typeof a === 'string' ? objects.get(a)!.inst as unknown as number : yield* a.run(c));
        o.inst = def.make(v, { device: q => hw.device?.(q), show: (id, s) => hw.show?.(id, s), millis: () => hw.millis() });
      });
    } while (eat(','));
    need(';');
  }
  function method(name: string, line: number): Expr {
    const o = objects.get(name)!; need('.'); const m = ident(); need('('); const args = list(')');
    const known = LIBS[o.lib].make([], { device: () => undefined, show: () => {}, millis: () => 0 }).methods; // la liste des méthodes
    const sig = Object.hasOwn(known, m) ? known[m] : undefined;
    if (!sig) throw new SketchError(line, `${name}.${m}() n'est pas encore pris en charge.`);
    if (args.length < sig[0] || args.length > sig[1]) throw new SketchError(line, `${name}.${m}() : nombre d'arguments incorrect.`);
    return { t: sig[2], run: function* (c) { const v: V[] = []; for (const a of args) v.push(yield* a.run(c)); return o.inst!.methods[m][3](v, args.map(a => a.t)); } };
  }

  function primary(): Expr {
    const t = next(); const line = t.line;
    if (t.k === 'num') { const float = !/^0[xXbB]/.test(t.v) && /[.eE]/.test(t.v); const n = Number(t.v); return lit(float ? 'float' : n > 32767 && intBits === 16 || n > 2147483647 ? 'long' : 'int', n); }
    if (t.k === 'str') return lit('String', t.v);
    if (t.k === 'chr') return lit('char', t.v.charCodeAt(0));
    if (t.k === 'op' && t.v === '(') {
      if (peek().k === 'id' && TYPES.has(peek().v) && peek(1).v === ')') { const to = TYPES.get(next().v)!; next(); const e = unary(); return { t: to, run: function* (c) { return cast(to, yield* e.run(c), line); } }; }
      const e = expr(); need(')'); return { t: e.t, array: e.array, run: e.run, ref: e.ref };
    }
    if (t.k !== 'id') throw new SketchError(line, `« ${t.v || 'fin du programme'} » inattendu.`);
    const name = t.v;
    if (name === 'sizeof') {
      need('('); const e = expr(); need(')');
      return { t: 'int', run: function* (c) { if (!e.array) return 1; const b = yield* e.ref!(c); return (b.v as Box[]).length; } };
    }
    if (objects.has(name)) return method(name, line);
    if (name === 'Wire' && eat('.')) { ident(); need('('); list(')'); return lit('void', 0); } // Wire.begin() : le bus est prêt
    if (name === 'F') { need('('); const e = expr(); need(')'); return e; } // texte gardé en mémoire flash
    if (name === 'checkForBeat') {
      need('('); const e = expr(); need(')');
      return { t: 'bool', run: function* (c) { const above = +(yield* e.run(c)) > 100700; const rise = above && !beat.above; beat.above = above; return rise ? 1 : 0; } };
    }
    if (name === 'Serial') {
      if (!eat('.')) return lit('bool', 1);
      const m = ident(); need('('); return serial(m, list(')'), line);
    }
    const sv = servos.get(name);
    if (sv) { need('.'); const m = ident(); need('('); return servo(sv, m, list(')'), line); }
    if (name === 'Servo') throw new SketchError(line, 'déclarez le servo en haut du programme, hors des fonctions.');
    if (TYPES.has(name) && is('(')) { next(); const e = expr(); need(')'); const to = TYPES.get(name)!; return { t: to, run: function* (c) { const v = yield* e.run(c); return to === 'String' ? text(e.t, v) : cast(to, v, line); } }; }
    if (eat('(')) return call(name, list(')'), line);
    const d = typeOf(name);
    if (d) {
      const ref = function* (c: Ctx) { const b = lookup(c, name); if (!b) throw new SketchError(line, `« ${name} » n'est pas encore définie.`); return b; };
      return { t: d.t, array: d.array, ref, run: function* (c) { if (d.array) throw new SketchError(line, `« ${name} » est un tableau : indiquez une case, ${name}[0].`); return (yield* ref(c)).v as V; } };
    }
    if (constants.has(name)) return lit(name === 'PI' ? 'float' : 'int', constants.get(name)!);
    throw new SketchError(line, UNSUPPORTED.has(name) ? `« ${name} » n'est pas encore pris en charge.` : `« ${name} » n'est pas défini.`);
  }
  function list(close: string): Expr[] {
    const out: Expr[] = []; if (eat(close)) return out;
    do out.push(expr()); while (eat(','));
    need(close); return out;
  }
  const writable = (e: Expr, line: number) => { if (!e.ref || e.array) throw new SketchError(line, 'on ne peut pas modifier cette valeur.'); return e.ref; };
  const store = (box: Box, v: V, line: number) => { if (box.const) throw new SketchError(line, 'une constante (const) ne peut pas être modifiée.'); box.v = cast(box.t, v, line); return box.v; };
  const step = (e: Expr, op: string, after: boolean, line: number): Expr => {
    const ref = writable(e, line);
    return { t: e.t, run: function* (c) { const b = yield* ref(c); const old = b.v as number; const v = store(b, old + (op === '++' ? 1 : -1), line); return after ? old : v; } };
  };

  function postfix(): Expr {
    let e = primary();
    for (;;) {
      const line = peek().line;
      if (eat('[')) {
        const index = expr(); need(']');
        if (!e.array) throw new SketchError(line, 'ceci n\'est pas un tableau.');
        const base = e.ref!;
        const ref = function* (c: Ctx) { const a = (yield* base(c)).v as Box[]; const i = Math.trunc(+(yield* index.run(c))); if (!(i >= 0 && i < a.length)) throw new SketchError(line, `case ${i} hors du tableau (0 à ${a.length - 1}).`); return a[i]; };
        e = { t: e.t, ref, run: function* (c) { return (yield* ref(c)).v as V; } };
      } else if (is('++') || is('--')) e = step(e, next().v, true, line);
      else if (is('.')) throw new SketchError(line, 'les méthodes d\'objet ne sont pas encore prises en charge.');
      else return e;
    }
  }
  function unary(): Expr {
    const line = peek().line;
    if (is('++') || is('--')) { const op = next().v; return step(unary(), op, false, line); }
    if (is('-') || is('+') || is('!') || is('~')) {
      const op = next().v; const e = unary(); const t: T = op === '!' ? 'bool' : e.t === 'float' || e.t === 'long' ? e.t : 'int';
      return { t, run: function* (c) { const v = +(yield* e.run(c)); return cast(t, op === '-' ? -v : op === '!' ? +!v : op === '~' ? ~v : v, line); } };
    }
    return postfix();
  }
  function binary(min: number): Expr {
    let a = unary();
    while (peek().k === 'op' && (PREC[peek().v] ?? 0) >= min && Object.hasOwn(PREC, peek().v)) { const o = next(); a = arith(o.v, a, binary(PREC[o.v] + 1), o.line); }
    return a;
  }
  function expr(): Expr {
    const a = binary(1); const line = peek().line;
    if (eat('?')) { const x = expr(); need(':'); const y = expr(); return { t: x.t === 'float' || y.t === 'float' ? 'float' : x.t, run: function* (c) { return yield* ((yield* a.run(c)) ? x : y).run(c); } }; }
    if (peek().k === 'op' && /^([-+*/%&|^]|<<|>>)?=$/.test(peek().v)) {
      const op = next().v.slice(0, -1); const ref = writable(a, line); const rhs = expr(); const value = op ? arith(op, a, rhs, line) : rhs;
      return { t: a.t, run: function* (c) { const v = yield* value.run(c); const b = yield* ref(c); return store(b, b.t === 'String' ? text(value.t, v) : v, line) as V; } };
    }
    return a;
  }

  // Début d'une déclaration : modificateurs et type.
  const startsDecl = () => peek().k === 'id' && (MODIFIERS.has(peek().v) || TYPES.has(peek().v) && peek(1).v !== '(');
  function typeSpec(): { t: T; isConst: boolean; isStatic: boolean } {
    let isConst = false, isStatic = false, unsigned = false, t: T | undefined;
    while (peek().k === 'id' && (MODIFIERS.has(peek().v) || TYPES.has(peek().v))) {
      const w = next().v;
      if (w === 'const') isConst = true; else if (w === 'static') isStatic = true; else if (w === 'unsigned') unsigned = true;
      else if (TYPES.has(w) && !(t === 'long' && w === 'int')) t = TYPES.get(w);
    }
    t ??= 'int';
    return { t: unsigned && t === 'int' && intBits === 16 ? 'word' : unsigned && t === 'char' ? 'byte' : t, isConst, isStatic };
  }
  // Variables d'une même ligne, à partir du nom déjà lu.
  function declaration(spec: ReturnType<typeof typeSpec>, first: string): Stmt {
    const inits: ((c: Ctx) => Gen<void>)[] = []; let name = first;
    if (spec.t === 'void') throw new SketchError(peek().line, 'une variable ne peut pas être de type void.');
    for (;;) {
      const line = toks[at - 1].line; const n = name; let size: Expr | undefined, items: Expr[] | undefined, value: Expr | undefined; let array = false;
      if (eat('[')) { array = true; if (!is(']')) size = expr(); need(']'); }
      if (eat('=')) { if (array) { need('{'); items = list('}'); } else value = expr(); }
      else if (spec.isConst) throw new SketchError(line, `la constante « ${n} » doit recevoir une valeur.`);
      declared[declared.length - 1].set(n, { t: spec.t, array });
      const key = {}; const global = declared.length === 1;
      inits.push(function* (c) {
        const scope = global ? globals : c.scopes[c.scopes.length - 1];
        if (spec.isStatic && statics.has(key)) { scope.set(n, statics.get(key)!); return; }
        const zero: V = spec.t === 'String' ? '' : 0; let box: Box;
        if (array) {
          const values: V[] = []; for (const e of items ?? []) values.push(cast(spec.t, yield* e.run(c), line));
          const len = size ? Math.trunc(+(yield* size.run(c))) : values.length;
          if (!(len > 0 && len <= 2000) || values.length > len) throw new SketchError(line, `taille du tableau « ${n} » incorrecte.`);
          box = { t: spec.t, v: Array.from({ length: len }, (_, i) => ({ t: spec.t, v: values[i] ?? zero, const: spec.isConst })) };
        } else { const v = value ? yield* value.run(c) : zero; box = { t: spec.t, const: spec.isConst, v: cast(spec.t, spec.t === 'String' && value ? text(value.t, v) : v, line) }; }
        scope.set(n, box); if (spec.isStatic) statics.set(key, box);
      });
      if (!eat(',')) break; name = ident();
    }
    need(';');
    return function* (c) { for (const f of inits) yield* f(c); return null; };
  }

  function block(): Stmt {
    const body = scoped(() => { const out: Stmt[] = []; while (!eat('}')) { if (peek().k === 'end') throw new SketchError(peek().line, 'il manque « } ».'); out.push(statement()); } return out; });
    return function* (c) {
      c.scopes.push(new Map());
      try { for (const s of body) { const f = yield* s(c); if (f) return f; } return null; } finally { c.scopes.pop(); }
    };
  }
  function loop(cond: Expr | null, body: Stmt, after: Expr | null, checkFirst: boolean): Stmt {
    return function* (c) {
      for (let first = true; ; first = false) {
        yield* tick();
        if (cond && (checkFirst || !first) && !(yield* cond.run(c))) break;
        const f = yield* body(c);
        if (f?.f === 'break') break; if (f?.f === 'return') return f;
        if (after) yield* after.run(c);
      }
      return null;
    };
  }
  const paren = () => { need('('); const e = expr(); need(')'); return e; };
  function statement(): Stmt {
    const line = peek().line;
    if (eat('{')) return block();
    if (eat(';')) return function* () { return null; };
    const word = peek().k === 'id' ? peek().v : '';
    if (word === 'if') {
      next(); const cond = paren(); const yes = scoped(statement);
      const no = peek().v === 'else' ? (next(), scoped(statement)) : null;
      return function* (c) { return (yield* cond.run(c)) ? yield* yes(c) : no ? yield* no(c) : null; };
    }
    if (word === 'while') { next(); const cond = paren(); return loop(cond, scoped(statement), null, true); }
    if (word === 'do') {
      next(); const body = scoped(statement); if (ident() !== 'while') throw new SketchError(line, '« while » attendu après do.');
      const cond = paren(); need(';'); return loop(cond, body, null, false);
    }
    if (word === 'for') {
      next(); need('(');
      return scoped(() => {
        let init: Stmt | null = null;
        if (startsDecl()) { const spec = typeSpec(); init = declaration(spec, ident()); } else if (!eat(';')) { const e = expr(); need(';'); init = function* (c) { yield* e.run(c); return null; }; }
        const cond = is(';') ? null : expr(); need(';');
        const after = is(')') ? null : expr(); need(')');
        const run = loop(cond, scoped(statement), after, true);
        return function* (c: Ctx) { c.scopes.push(new Map()); try { if (init) yield* init(c); return yield* run(c); } finally { c.scopes.pop(); } } as Stmt;
      });
    }
    if (word === 'return') { next(); const e = is(';') ? null : expr(); need(';'); return function* (c) { return { f: 'return', v: e ? yield* e.run(c) : 0 }; }; }
    if (word === 'break' || word === 'continue') { next(); need(';'); return function* () { return { f: word }; }; }
    if (UNSUPPORTED.has(word)) throw new SketchError(line, `« ${word} » n'est pas encore pris en charge.`);
    if (startsDecl()) { const spec = typeSpec(); return declaration(spec, ident()); }
    const e = expr(); need(';');
    return function* (c) { yield* tick(); yield* e.run(c); return null; };
  }

  // Les fonctions peuvent être appelées avant leur définition : on relève d'abord leurs signatures.
  let depth = 0;
  for (let i = 0; i < toks.length - 3; i++) {
    const t = toks[i];
    if (t.v === '{' && t.k === 'op') depth++; else if (t.v === '}' && t.k === 'op') depth--;
    if (depth || t.k !== 'id' || !TYPES.has(t.v) || toks[i + 1].k !== 'id' || toks[i + 2].v !== '(') continue;
    const params: Fn['params'] = []; let j = i + 3;
    while (j < toks.length - 1 && toks[j].v !== ')') {
      const save = at; at = j;
      if (toks[at].v === 'void' && toks[at + 1].v === ')') { j = at + 1; at = save; break; }
      const spec = typeSpec(); const name = ident(); if (is('[') || is('&') || is('*')) throw new SketchError(peek().line, 'paramètres tableaux, références et pointeurs : pas encore pris en charge.');
      params.push({ name, t: spec.t }); eat(','); j = at; at = save;
    }
    fns.set(toks[i + 1].v, { t: TYPES.get(t.v)!, params, body: null, line: t.line });
  }

  const top: Stmt[] = [];
  while (peek().k !== 'end') {
    const line = peek().line;
    if (eat(';')) continue;
    if (peek().v === 'Servo' && peek(1).k === 'id') {
      if (!/#\s*include\s*[<"](ESP32)?Servo\.h[>"]/.test(source)) throw new SketchError(line, 'ajoutez #include <Servo.h> en haut du programme.');
      next(); do servos.set(ident(), { pin: -1, deg: 90 }); while (eat(',')); need(';'); continue;
    }
    if (peek().k === 'id' && Object.hasOwn(LIBS, peek().v) && peek(1).k === 'id') { declareObject(next().v); continue; }
    if (!startsDecl()) throw new SketchError(line, UNSUPPORTED.has(peek().v) ? `« ${peek().v} » n'est pas encore pris en charge.` : 'déclaration de variable ou de fonction attendue.');
    const spec = typeSpec(); const name = ident();
    if (eat('(')) {
      const fn = fns.get(name); if (!fn) throw new SketchError(line, `fonction « ${name} » mal écrite.`);
      while (!eat(')')) { if (next().k === 'end') throw new SketchError(line, 'il manque « ) ».'); }
      if (eat(';')) continue; // prototype
      need('{');
      fn.body = scoped(() => { for (const p of fn.params) declared[declared.length - 1].set(p.name, { t: p.t, array: false }); return block(); });
    } else top.push(declaration(spec, name));
  }
  for (const [name, fn] of fns) if (!fn.body) throw new SketchError(fn.line, `la fonction « ${name} » n'a pas de contenu.`);
  for (const name of ['setup', 'loop']) if (!fns.has(name)) throw new SketchError(1, `il manque la fonction « void ${name}() ».`);

  return function* (hardware: Hardware) {
    hw = hardware; globals.clear(); statics.clear(); ops = 0; for (const s of servos.values()) { s.pin = -1; s.deg = 90; }
    const c: Ctx = { scopes: [], depth: 0 };
    beat = { above: false };
    for (const b of builds) yield* b(c);
    for (const s of top) yield* s(c);
    yield* fns.get('setup')!.body!({ scopes: [], depth: 1 });
    for (;;) { yield* tick(); yield* fns.get('loop')!.body!({ scopes: [], depth: 1 }); }
  };
}

// Fait avancer un programme de « ms » millisecondes de temps simulé.
export function runner(program: (hw: Hardware) => Gen<void>, hw: Omit<Hardware, 'millis'>): { advance: (ms: number) => void; now: () => number } {
  let now = 0, wake = 0, done = false;
  const gen = program({ ...hw, millis: () => now });
  return {
    now: () => now,
    advance(ms) {
      const until = now + ms;
      for (let budget = 2000; !done && wake <= until && budget > 0; budget--) {
        now = wake; const r = gen.next();
        if (r.done) done = true; else wake = now + r.value;
      }
      now = until; if (wake < until) wake = until;
    },
  };
}
