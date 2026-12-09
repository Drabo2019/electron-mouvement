// Interprète d'un sous-ensemble de MicroPython (modules machine, time, random), pour piloter les broches du simulateur.
// Sûreté : comme pour le C++, aucun eval ; les noms sont cherchés dans des Map et les attributs dans des listes fermées.
import { SketchError, type Hardware } from './sketch';

export interface PyBoard { type: string; led: number; adcBits: number }
type Gen<R> = Generator<number, R, void>; // les nombres produits sont des attentes en millisecondes

// ---------- Valeurs ----------
class Fl { constructor(public n: number) {} } // float : Python affiche 2.0 et non 2
class List { constructor(public items: Val[], public tuple = false) {} }
class Range { constructor(public a: number, public b: number, public s: number) {} }
class Obj { duty = 0; hz = 0; constructor(public kind: 'pin' | 'pwm' | 'adc', public pin: number) {} }
type Args = Val[]; type Kw = Map<string, Val>;
class Native { constructor(public name: string, public call: (a: Args, kw: Kw, line: number) => Gen<Val>, public attrs?: Map<string, Val>) {} }
class Func { constructor(public name: string, public params: string[], public defaults: Val[], public body: Stmt, public locals: Set<string>, public globals: Set<string>) {} }
type Val = number | string | boolean | null | Fl | List | Range | Obj | Native | Func;
interface Frame { vars: Map<string, Val>; fn: Func | null; depth: number }
type Run = (f: Frame) => Gen<Val>;
interface Expr { run: Run; set?: (f: Frame, v: Val) => Gen<void>; names?: string[] /* variables qu'une affectation crée */ }
type Flow = { f: 'break' | 'continue' } | { f: 'return'; v: Val } | null;
type Stmt = (f: Frame) => Gen<Flow>;

// ---------- Mots ----------
interface Tok { k: 'num' | 'str' | 'fstr' | 'id' | 'op' | 'nl' | 'indent' | 'dedent' | 'end'; v: string; line: number }
const OPS = ['**=', '//=', '<<=', '>>=', '**', '//', '<<', '>>', '<=', '>=', '==', '!=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '->', '+', '-', '*', '/', '%', '<', '>', '=', '&', '|', '^', '~', '(', ')', '[', ']', '{', '}', ':', ',', '.', ';', '@'];
const ESC: Record<string, string> = { n: '\n', t: '\t', r: '\r', '0': '\0', '\\': '\\', '"': '"', "'": "'" };
const unescape = (s: string) => s.replace(/\\([\s\S])/g, (_, c) => c === '\n' ? '' : ESC[c] ?? '\\' + c);

function lex(src: string): Tok[] {
  const out: Tok[] = []; const indents = [0]; let i = 0, line = 1, open = 0, start = true;
  const re = /[ \t\r\f]+|#[^\n]*|\\\r?\n|([rRfFbB]{0,2})("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*\.?[\d_]*|\.\d+)(?:[eE][+-]?\d+)?)|([\p{L}_][\p{L}\p{N}_]*)/uy;
  const push = (k: Tok['k'], v: string) => { out.push({ k, v, line }); if (out.length > 20000) throw new SketchError(line, 'programme trop long.'); };
  while (i < src.length) {
    if (start && !open) {
      const lead = /^[ \t\f]*/.exec(src.slice(i, i + 200))![0]; const after = src[i + lead.length];
      if (after !== '\n' && after !== '\r' && after !== '#' && after !== undefined) {
        const width = [...lead].reduce((n, c) => c === '\t' ? n + 8 - n % 8 : n + 1, 0);
        if (width > indents[indents.length - 1]) { indents.push(width); push('indent', ''); }
        while (width < indents[indents.length - 1]) { indents.pop(); push('dedent', ''); }
        if (width !== indents[indents.length - 1]) throw new SketchError(line, 'indentation incohérente.');
      }
      start = false;
    }
    if (src[i] === '\n') {
      if (!open) { if (out.length && !['nl', 'indent', 'dedent'].includes(out[out.length - 1].k)) push('nl', ''); start = true; }
      line++; i++; continue;
    }
    re.lastIndex = i; const m = re.exec(src);
    if (m) {
      const s = m[0];
      if (m[2] !== undefined) {
        const prefix = m[1].toLowerCase(); const q = m[2].startsWith('"""') || m[2].startsWith("'''") ? 3 : 1;
        const body = m[2].slice(q, -q);
        push(prefix.includes('f') ? 'fstr' : 'str', prefix.includes('r') ? body : unescape(body));
      } else if (m[3] !== undefined) push('num', m[3].replace(/_/g, ''));
      else if (m[4] !== undefined) push('id', m[4]);
      line += s.split('\n').length - 1; i += s.length; continue;
    }
    const op = OPS.find(o => src.startsWith(o, i));
    if (!op) throw new SketchError(line, src[i] === '"' || src[i] === "'" ? 'texte non refermé (guillemet manquant).' : `caractère inattendu « ${src[i]} ».`);
    if ('([{'.includes(op)) open++; else if (')]}'.includes(op)) open = Math.max(0, open - 1);
    push('op', op); i += op.length;
  }
  if (out.length && out[out.length - 1].k !== 'nl') push('nl', '');
  while (indents.length > 1) { indents.pop(); push('dedent', ''); }
  push('end', ''); return out;
}

// ---------- Opérations ----------
const isNum = (v: Val): v is number | boolean | Fl => typeof v === 'number' || typeof v === 'boolean' || v instanceof Fl;
const raw = (v: number | boolean | Fl) => v instanceof Fl ? v.n : Number(v);
const kindOf = (v: Val) => v === null ? 'None' : typeof v === 'string' ? 'texte' : isNum(v) ? 'nombre' : v instanceof List ? 'liste' : 'objet';
const truth = (v: Val): boolean => v instanceof Fl ? v.n !== 0 : v instanceof List ? v.items.length > 0 : v instanceof Range ? rangeLen(v) > 0 : !!v;
const rangeLen = (r: Range) => Math.max(0, Math.ceil((r.b - r.a) / r.s));
const equal = (a: Val, b: Val): boolean => isNum(a) && isNum(b) ? raw(a) === raw(b) : a instanceof List && b instanceof List ? a.tuple === b.tuple && a.items.length === b.items.length && a.items.every((x, i) => equal(x, b.items[i])) : a === b;
const int = (n: number, line: number) => { if (!Number.isSafeInteger(n)) throw new SketchError(line, 'nombre trop grand.'); return n + 0; };
const long = (s: string, line: number) => { if (s.length > 4000) throw new SketchError(line, 'texte trop long.'); return s; };
const many = (items: Val[], line: number) => { if (items.length > 2000) throw new SketchError(line, 'liste trop longue.'); return items; };

const floatText = (n: number) => Number.isNaN(n) ? 'nan' : !Number.isFinite(n) ? (n > 0 ? 'inf' : '-inf') : Number.isInteger(n) && Math.abs(n) < 1e16 ? n.toFixed(1) : String(n);
function str(v: Val, quoted = false, depth = 0): string {
  if (typeof v === 'string') return quoted ? `'${v}'` : v;
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (v === null) return 'None';
  if (typeof v === 'number') return String(v);
  if (v instanceof Fl) return floatText(v.n);
  if (v instanceof List) {
    if (depth > 3) return '…';
    const inside = v.items.slice(0, 200).map(x => str(x, true, depth + 1)).join(', ');
    return v.tuple ? `(${inside}${v.items.length === 1 ? ',' : ''})` : `[${inside}]`;
  }
  if (v instanceof Range) return `range(${v.a}, ${v.b})`;
  if (v instanceof Obj) return `${v.kind === 'pin' ? 'Pin' : v.kind.toUpperCase()}(${v.pin})`;
  return `<${v.name}>`;
}
// {valeur:spec} des f-strings : remplissage, alignement, largeur, précision, type.
function format(v: Val, spec: string, line: number): string {
  const m = /^(?:(.)?([<>^]))?(0)?(\d{1,3})?(?:\.(\d{1,2}))?([dfxXbs%])?$/.exec(spec);
  if (!m) throw new SketchError(line, `format « ${spec} » pas encore pris en charge.`);
  const [, fill, align, zero, width, precision, type] = m;
  let s: string;
  if (type && type !== 's') {
    if (!isNum(v)) throw new SketchError(line, `le format « ${type} » demande un nombre.`);
    const n = raw(v);
    s = type === 'f' ? n.toFixed(Number(precision ?? 6)) : type === '%' ? (n * 100).toFixed(Number(precision ?? 6)) + '%' : Math.trunc(n).toString(type === 'd' ? 10 : type === 'b' ? 2 : 16);
    if (type === 'X') s = s.toUpperCase();
  } else s = precision !== undefined && isNum(v) ? raw(v).toFixed(Number(precision)) : str(v);
  const w = Number(width ?? 0); if (s.length >= w) return s;
  const pad = fill ?? (zero ? '0' : ' '); const side = align ?? (isNum(v) ? '>' : '<'); const n = w - s.length;
  return side === '<' ? s + pad.repeat(n) : side === '>' ? pad.repeat(n) + s : pad.repeat(n >> 1) + s + pad.repeat(n - (n >> 1));
}

function arith(op: string, a: Val, b: Val, line: number): Val {
  const bad = () => new SketchError(line, `opération « ${op} » impossible entre ${kindOf(a)} et ${kindOf(b)}.${op === '+' && (typeof a === 'string' || typeof b === 'string') ? ' Utilisez str() pour transformer le nombre en texte.' : ''}`);
  if (typeof a === 'string' && typeof b === 'string' && op === '+') return long(a + b, line);
  if (a instanceof List && b instanceof List && op === '+') return new List(many([...a.items, ...b.items], line), a.tuple);
  if (op === '*' && (typeof a === 'string' || a instanceof List) && typeof b === 'number') {
    const n = Math.max(0, b);
    if (typeof a === 'string') { if (a.length * n > 4000) throw new SketchError(line, 'texte trop long.'); return a.repeat(n); }
    if (a.items.length * n > 2000) throw new SketchError(line, 'liste trop longue.');
    return new List(Array.from({ length: n }, () => a.items).flat(), a.tuple);
  }
  if (!isNum(a) || !isNum(b)) throw bad();
  const x = raw(a), y = raw(b); const float = a instanceof Fl || b instanceof Fl;
  if (['&', '|', '^', '<<', '>>'].includes(op)) {
    if (float) throw new SketchError(line, `« ${op} » demande des nombres entiers.`);
    if ((op === '<<' || op === '>>') && !(y >= 0 && y <= 64)) throw new SketchError(line, 'décalage de 0 à 64 bits.');
    const p = BigInt(x), q = BigInt(y);
    return int(Number(op === '&' ? p & q : op === '|' ? p | q : op === '^' ? p ^ q : op === '<<' ? p << q : p >> q), line);
  }
  if ((op === '/' || op === '//' || op === '%') && y === 0) throw new SketchError(line, 'division par zéro.');
  const r = op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : op === '/' ? x / y : op === '//' ? Math.floor(x / y) : op === '%' ? x - Math.floor(x / y) * y : x ** y;
  return float || op === '/' || (op === '**' && y < 0) ? new Fl(r) : int(r, line);
}
function compare(op: string, a: Val, b: Val, line: number): boolean {
  if (op === '==') return equal(a, b);
  if (op === '!=') return !equal(a, b);
  if (op === 'is') return a === b;
  if (op === 'is not') return a !== b;
  if (op === 'in' || op === 'not in') {
    const found = typeof b === 'string' && typeof a === 'string' ? b.includes(a) : b instanceof List ? b.items.some(x => equal(a, x)) : b instanceof Range && isNum(a) ? Number.isInteger((raw(a) - b.a) / b.s) && (raw(a) - b.a) / b.s >= 0 && (raw(a) - b.a) / b.s < rangeLen(b) : null;
    if (found === null) throw new SketchError(line, `« in » impossible dans ${kindOf(b)}.`);
    return found === (op === 'in');
  }
  const both = typeof a === 'string' && typeof b === 'string';
  if (!both && !(isNum(a) && isNum(b))) throw new SketchError(line, `on ne peut pas comparer ${kindOf(a)} et ${kindOf(b)}.`);
  const x = both ? a : raw(a as number), y = both ? b : raw(b as number);
  return op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y : x >= y;
}

const MODULES = new Set(['machine', 'time', 'utime', 'random', 'urandom']);
const UNSUPPORTED = new Set(['class', 'lambda', 'with', 'yield', 'async', 'await', 'raise', 'assert', 'del', 'nonlocal', 'match']);
const RESERVED = new Set([...UNSUPPORTED, 'and', 'or', 'not', 'if', 'elif', 'else', 'while', 'for', 'in', 'is', 'def', 'return', 'break', 'continue', 'pass', 'global', 'import', 'from', 'try', 'except', 'finally', 'True', 'False', 'None', 'as']);

export function compilePython(source: string, board: PyBoard): (hw: Hardware) => Gen<void> {
  const toks = lex(source);
  let hw!: Hardware; let globals = new Map<string, Val>(); let ops = 0;
  function* tick(): Gen<void> { if (++ops >= 400) { ops = 0; yield 1; } } // une boucle sans sleep() ne bloque jamais la page
  function* wait(ms: number): Gen<Val> { ops = 0; yield Math.max(0, ms); return null; }

  // ---------- Matériel et modules ----------
  const num = (v: Val | undefined, line: number, what: string) => { if (v === undefined || !isNum(v)) throw new SketchError(line, `${what} : un nombre est attendu.`); return raw(v); };
  const fn = (name: string, lo: number, hi: number, f: (a: Args, kw: Kw, line: number) => Val, attrs?: Record<string, Val>) =>
    new Native(name, function* (a, kw, line) { if (a.length < lo || a.length > hi) throw new SketchError(line, `${name}() : nombre d'arguments incorrect.`); return f(a, kw, line); }, attrs && new Map(Object.entries(attrs)));
  const gpio = (v: Val | undefined, line: number): number => {
    if (v instanceof Obj) return v.pin;
    if (v === 'LED') return board.led;
    const n = num(v, line, 'numéro de broche');
    if (!Number.isInteger(n) || n < 0 || n > 64) throw new SketchError(line, `broche ${n} inconnue.`);
    return n;
  };
  const apply = (o: Obj) => hw.pwm(o.pin, o.duty, o.hz);
  const setFreq = (o: Obj, v: Val, line: number) => { const f = num(v, line, 'freq'); if (!(f >= 1 && f <= 20e6)) throw new SketchError(line, 'freq : de 1 Hz à 20 MHz.'); o.hz = f; };
  const setDuty = (o: Obj, name: string, v: Val, line: number) => {
    const n = num(v, line, name);
    if (name === 'duty' && board.type !== 'esp32') throw new SketchError(line, 'sur le Pico, utilisez duty_u16() (0 à 65535).');
    const full = name === 'duty' ? 1023 : name === 'duty_u16' ? 65535 : 1e9 / o.hz;
    o.duty = Math.max(0, Math.min(1, n / full));
  };
  const analog = (o: Obj, line: number) => {
    const v = hw.analogRead(o.pin);
    if (v < 0) throw new SketchError(line, `la broche ${o.pin} n'a pas d'entrée analogique.`);
    return v;
  };
  const makePin = fn('Pin', 1, 3, (a, kw, line) => {
    const o = new Obj('pin', gpio(a[0], line)); const mode = kw.get('mode') ?? a[1] ?? null; const pull = kw.get('pull') ?? a[2] ?? null; const value = kw.get('value');
    if (value !== undefined) hw.write(o.pin, truth(value) ? 1 : 0);
    if (mode !== null) hw.pinMode(o.pin, num(mode, line, 'mode') === 1 ? 1 : pull !== null && raw(pull as number) === 2 ? 2 : 0);
    return o;
  }, { IN: 0, OUT: 1, PULL_UP: 2, PULL_DOWN: 3 });
  const makePwm = fn('PWM', 1, 1, (a, kw, line) => {
    const o = new Obj('pwm', gpio(a[0], line)); o.hz = board.type === 'esp32' ? 5000 : 1000; o.duty = board.type === 'esp32' ? 0.5 : 0;
    let used = false;
    for (const [k, v] of kw) { if (k === 'freq') setFreq(o, v, line); else if (['duty', 'duty_u16', 'duty_ns'].includes(k)) setDuty(o, k, v, line); else throw new SketchError(line, `PWM : paramètre « ${k} » inconnu.`); used = true; }
    if (used) apply(o);
    return o;
  });
  const makeAdc = fn('ADC', 1, 1, (a, _kw, line) => {
    let n = gpio(a[0], line); if (board.type === 'pico' && n < 4) n += 26; // ADC(0) lit GP26
    const o = new Obj('adc', n); analog(o, line); return o;
  }, { ATTN_0DB: 0, ATTN_2_5DB: 1, ATTN_6DB: 2, ATTN_11DB: 3, WIDTH_12BIT: 3 });

  function member(o: Val, name: string, line: number): Val {
    const unknown = () => new SketchError(line, `« .${name} » n'est pas encore pris en charge ici.`);
    if (o instanceof Native) { const v = o.attrs?.get(name); if (v === undefined) throw unknown(); return v; }
    const method = (lo: number, hi: number, f: (a: Args, line: number) => Val) => fn(name, lo, hi, (a, _k, l) => f(a, l));
    if (o instanceof List && !o.tuple) {
      if (name === 'append') return method(1, 1, ([v], l) => { many(o.items, l).push(v); return null; });
      if (name === 'pop') return method(0, 1, ([i], l) => { const k = i === undefined ? o.items.length - 1 : num(i, l, 'pop'); const v = o.items.splice(k, 1); if (!v.length) throw new SketchError(l, 'pop() : case hors de la liste.'); return v[0]; });
    }
    if (o instanceof Obj && o.kind === 'pin') {
      if (name === 'value') return method(0, 1, ([v]) => { if (v === undefined) return hw.read(o.pin); hw.write(o.pin, truth(v) ? 1 : 0); return null; });
      if (name === 'on' || name === 'high') return method(0, 0, () => (hw.write(o.pin, 1), null));
      if (name === 'off' || name === 'low') return method(0, 0, () => (hw.write(o.pin, 0), null));
      if (name === 'toggle') return method(0, 0, () => (hw.write(o.pin, hw.read(o.pin) ? 0 : 1), null));
    }
    if (o instanceof Obj && o.kind === 'pwm') {
      if (name === 'freq') return method(0, 1, ([v], l) => { if (v === undefined) return Math.round(o.hz); setFreq(o, v, l); apply(o); return null; });
      if (name === 'duty_u16' || name === 'duty' || name === 'duty_ns') return method(0, 1, ([v], l) => {
        if (v === undefined) return Math.round(o.duty * (name === 'duty' ? 1023 : name === 'duty_u16' ? 65535 : 1e9 / o.hz));
        setDuty(o, name, v, l); apply(o); return null;
      });
      if (name === 'deinit') return method(0, 0, () => { o.duty = 0; hw.pwm(o.pin, 0, 0); return null; });
    }
    if (o instanceof Obj && o.kind === 'adc') {
      if (name === 'read_u16') return method(0, 0, (_a, l) => Math.round(analog(o, l) * 65535 / (2 ** board.adcBits - 1)));
      if (name === 'read' && board.type === 'esp32') return method(0, 0, (_a, l) => analog(o, l));
      if (name === 'atten' || name === 'width') return method(1, 1, () => null); // la plage simulée est toujours 0 à 3,3 V
    }
    throw unknown();
  }

  const sleeper = (name: string, perUnit: number) => new Native(name, function* (a, _kw, line) { return yield* wait(num(a[0], line, name) * perUnit); });
  const clock = () => Math.floor(hw.millis());
  const timeModule: Record<string, Val> = {
    sleep: sleeper('sleep', 1000), sleep_ms: sleeper('sleep_ms', 1), sleep_us: sleeper('sleep_us', 0.001),
    ticks_ms: fn('ticks_ms', 0, 0, clock), ticks_us: fn('ticks_us', 0, 0, () => Math.floor(hw.millis() * 1000)), time: fn('time', 0, 0, () => Math.floor(hw.millis() / 1000)),
    ticks_diff: fn('ticks_diff', 2, 2, ([a, b], _k, l) => num(a, l, 'ticks_diff') - num(b, l, 'ticks_diff')), ticks_add: fn('ticks_add', 2, 2, ([a, b], _k, l) => num(a, l, 'ticks_add') + num(b, l, 'ticks_add')),
  };
  const randomModule: Record<string, Val> = {
    random: fn('random', 0, 0, () => new Fl(Math.random())),
    randint: fn('randint', 2, 2, ([a, b], _k, l) => { const x = num(a, l, 'randint'); return Math.floor(x + Math.random() * (num(b, l, 'randint') - x + 1)); }),
    uniform: fn('uniform', 2, 2, ([a, b], _k, l) => { const x = num(a, l, 'uniform'); return new Fl(x + Math.random() * (num(b, l, 'uniform') - x)); }),
    choice: fn('choice', 1, 1, ([s], _k, l) => { if (!(s instanceof List) || !s.items.length) throw new SketchError(l, 'choice() attend une liste non vide.'); return s.items[Math.floor(Math.random() * s.items.length)]; }),
  };
  const mod = (name: string, entries: Record<string, Val>) => fn(name, -1, -1, () => null, entries);
  const modules = new Map<string, Native>([
    ['machine', mod('machine', { Pin: makePin, PWM: makePwm, ADC: makeAdc })],
    ['time', mod('time', timeModule)], ['utime', mod('utime', timeModule)],
    ['random', mod('random', randomModule)], ['urandom', mod('urandom', randomModule)],
  ]);

  const items = (v: Val, line: number): Val[] => {
    if (v instanceof List) return v.items;
    if (typeof v === 'string') return [...v];
    if (v instanceof Range) { if (rangeLen(v) > 2000) throw new SketchError(line, 'liste trop longue.'); return Array.from({ length: rangeLen(v) }, (_, i) => v.a + i * v.s); }
    throw new SketchError(line, `${kindOf(v)} : impossible de le parcourir.`);
  };
  const extreme = (name: string, better: string) => fn(name, 1, 2000, (a, _k, l) => {
    const list = a.length === 1 ? items(a[0], l) : a;
    if (!list.length) throw new SketchError(l, `${name}() d'une liste vide.`);
    return list.reduce((m, v) => compare(better, v, m, l) ? v : m);
  });
  const builtins = new Map<string, Val>([
    ['print', fn('print', 0, 50, (a, kw) => { const sep = kw.get('sep') ?? ' ', end = kw.get('end') ?? '\n'; hw.print((a.map(v => str(v)).join(str(sep)) + str(end)).slice(0, 4000)); return null; })],
    ['range', fn('range', 1, 3, (a, _k, l) => { const n = a.map(v => int(num(v, l, 'range'), l)); const s = n[2] ?? 1; if (!s) throw new SketchError(l, 'range() : le pas ne peut pas être nul.'); return n.length === 1 ? new Range(0, n[0], 1) : new Range(n[0], n[1], s); })],
    ['len', fn('len', 1, 1, ([v], _k, l) => v instanceof Range ? rangeLen(v) : typeof v === 'string' ? v.length : items(v, l).length)],
    ['int', fn('int', 0, 2, ([v, base], _k, l) => { if (v === undefined) return 0; const n = typeof v === 'string' ? (base === undefined ? (/^\s*[+-]?\d+\s*$/.test(v) ? Number(v) : NaN) : parseInt(v, num(base, l, 'int'))) : num(v, l, 'int'); if (!Number.isFinite(n)) throw new SketchError(l, `int() : « ${str(v)} » n'est pas un nombre entier.`); return int(Math.trunc(n), l); })],
    ['float', fn('float', 0, 1, ([v], _k, l) => { if (v === undefined) return new Fl(0); const n = typeof v === 'string' ? (v.trim() ? Number(v) : NaN) : num(v, l, 'float'); if (Number.isNaN(n)) throw new SketchError(l, `float() : « ${str(v)} » n'est pas un nombre.`); return new Fl(n); })],
    ['str', fn('str', 0, 1, ([v]) => long(v === undefined ? '' : str(v), 0))],
    ['bool', fn('bool', 0, 1, ([v]) => v === undefined ? false : truth(v))],
    ['abs', fn('abs', 1, 1, ([v], _k, l) => { const n = Math.abs(num(v, l, 'abs')); return v instanceof Fl ? new Fl(n) : n; })],
    ['round', fn('round', 1, 2, ([v, d], _k, l) => {
      const x = num(v, l, 'round');
      if (d !== undefined) { const p = 10 ** num(d, l, 'round'); const r = Math.round(x * p) / p; return v instanceof Fl ? new Fl(r) : int(r, l); }
      return int(Math.abs(x % 1) === 0.5 ? 2 * Math.round(x / 2) : Math.round(x), l); // les demis vont au pair, comme en Python
    })],
    ['min', extreme('min', '<')], ['max', extreme('max', '>')],
    ['sum', fn('sum', 1, 1, ([v], _k, l) => items(v, l).reduce((s, x) => arith('+', s, x, l), 0 as Val))],
    ['list', fn('list', 0, 1, ([v], _k, l) => new List(v === undefined ? [] : [...items(v, l)]))],
    ['enumerate', fn('enumerate', 1, 2, ([v, s], _k, l) => new List(items(v, l).map((x, i) => new List([i + (s === undefined ? 0 : num(s, l, 'enumerate')), x], true))))],
    ['__name__', '__main__'],
  ]);

  // ---------- Analyse ----------
  let at = 0; let fnNames: { locals: Set<string>; globals: Set<string> } | null = null; let loops = 0;
  const peek = (n = 0) => toks[Math.min(at + n, toks.length - 1)];
  const next = () => toks[Math.min(at++, toks.length - 1)];
  const is = (v: string) => (peek().k === 'op' || peek().k === 'id') && peek().v === v;
  const eat = (v: string) => is(v) && !!next();
  const need = (v: string) => { if (!eat(v)) throw new SketchError(v === ':' && toks[at - 1] ? toks[at - 1].line : peek().line, `« ${v} » attendu${peek().v ? ` avant « ${peek().v} »` : ''}.`); };
  const ident = () => { const t = next(); if (t.k !== 'id' || RESERVED.has(t.v)) throw new SketchError(t.line, 'un nom est attendu.'); return t.v; };

  const lit = (v: Val): Expr => ({ run: function* () { return v; } });
  const assignName = (f: Frame, name: string, v: Val) => { (f.fn && !f.fn.globals.has(name) ? f.vars : globals).set(name, v); };
  const named = (name: string, line: number): Expr => ({
    run: function* (f) {
      const local = f.fn && !f.fn.globals.has(name) && f.fn.locals.has(name);
      const v = local ? f.vars.get(name) : globals.has(name) ? globals.get(name) : builtins.get(name);
      if (v === undefined) throw new SketchError(line, local ? `« ${name} » est utilisée avant d'avoir une valeur. Pour modifier une variable extérieure : global ${name}.` : `« ${name} » n'est pas défini.`);
      return v;
    },
    set: function* (f, v) { assignName(f, name, v); },
    names: [name],
  });
  const target = (e: Expr, line: number) => { if (!e.set) throw new SketchError(line, 'on ne peut pas modifier cette valeur.'); return e.set; };
  // nom affecté dans la fonction en cours d'analyse : il y devient local
  const marks = (...names: string[]) => { for (const n of names) fnNames?.locals.add(n); };

  function tuple(parts: Expr[]): Expr {
    return {
      names: parts.flatMap(p => p.names ?? []),
      run: function* (f) { const v: Val[] = []; for (const p of parts) v.push(yield* p.run(f)); return new List(v, true); },
      set: parts.every(p => p.set) ? function* (f, v) {
        if (!(v instanceof List) || v.items.length !== parts.length) throw new SketchError(toks[at - 1].line, `${parts.length} valeurs attendues.`);
        const copy = [...v.items]; for (let i = 0; i < parts.length; i++) yield* parts[i].set!(f, copy[i]);
      } : undefined,
    };
  }
  // une expression, ou plusieurs séparées par des virgules (tuple)
  function exprs(): Expr {
    const first = expr(); if (!is(',')) return first;
    const parts = [first]; while (eat(',')) { if (peek().k === 'nl' || is('=') || is(':') || is(')')) break; parts.push(expr()); }
    return tuple(parts);
  }
  function expr(): Expr {
    const a = or();
    if (!is('if')) return a;
    next(); const cond = or(); need('else'); const b = expr();
    return { run: function* (f) { return yield* (truth(yield* cond.run(f)) ? a : b).run(f); } };
  }
  function or(): Expr {
    let a = and();
    while (eat('or')) { const x = a, y = and(); a = { run: function* (f) { const v = yield* x.run(f); return truth(v) ? v : yield* y.run(f); } }; }
    return a;
  }
  function and(): Expr {
    let a = not();
    while (eat('and')) { const x = a, y = not(); a = { run: function* (f) { const v = yield* x.run(f); return truth(v) ? yield* y.run(f) : v; } }; }
    return a;
  }
  function not(): Expr {
    if (!eat('not')) return comparison();
    const a = not(); return { run: function* (f) { return !truth(yield* a.run(f)); } };
  }
  function compOp(): string | null {
    if (peek().k === 'op' && ['==', '!=', '<', '>', '<=', '>='].includes(peek().v)) return next().v;
    if (eat('in')) return 'in';
    if (eat('is')) return eat('not') ? 'is not' : 'is';
    if (is('not') && peek(1).v === 'in') { next(); next(); return 'not in'; }
    return null;
  }
  function comparison(): Expr {
    const first = binary(0); const rest: [string, Expr, number][] = [];
    for (let line = peek().line, op = compOp(); op; line = peek().line, op = compOp()) rest.push([op, binary(0), line]);
    if (!rest.length) return first;
    return { run: function* (f) { // a < b < c, comme en Python
      let a = yield* first.run(f);
      for (const [op, e, line] of rest) { const b = yield* e.run(f); if (!compare(op, a, b, line)) return false; a = b; }
      return true;
    } };
  }
  const LEVELS = [['|'], ['^'], ['&'], ['<<', '>>'], ['+', '-'], ['*', '/', '//', '%']];
  const both = (op: string, a: Expr, b: Expr, line: number): Expr => ({ run: function* (f) { const x = yield* a.run(f); return arith(op, x, yield* b.run(f), line); } });
  function binary(level: number): Expr {
    if (level === LEVELS.length) return unary();
    let a = binary(level + 1);
    while (peek().k === 'op' && LEVELS[level].includes(peek().v)) { const o = next(); a = both(o.v, a, binary(level + 1), o.line); }
    return a;
  }
  function unary(): Expr {
    if (peek().k === 'op' && ['-', '+', '~'].includes(peek().v)) {
      const { v: op, line } = next(); const a = unary();
      return { run: function* (f) { const v = yield* a.run(f); const n = num(v, line, op); if (op === '~') return int(-n - 1, line); const r = op === '-' ? -n : n; return v instanceof Fl ? new Fl(r) : r + 0; } };
    }
    const a = postfix();
    if (!is('**')) return a;
    const line = next().line; return both('**', a, unary(), line);
  }
  function* invoke(callee: Val, args: Args, kw: Kw, depth: number, line: number): Gen<Val> {
    if (callee instanceof Native) return yield* callee.call(args, kw, line);
    if (callee instanceof Obj && callee.kind === 'pin') return yield* invoke(member(callee, 'value', line), args, kw, depth, line); // led(1)
    if (!(callee instanceof Func)) throw new SketchError(line, `${kindOf(callee)} : ce n'est pas une fonction.`);
    const { name, params, defaults } = callee;
    if (args.length > params.length) throw new SketchError(line, `${name}() : trop d'arguments.`);
    const vars = new Map<string, Val>(params.slice(0, args.length).map((p, i) => [p, args[i]]));
    for (const [k, v] of kw) { if (!params.includes(k) || vars.has(k)) throw new SketchError(line, `${name}() : argument « ${k} » inattendu.`); vars.set(k, v); }
    const required = params.length - defaults.length;
    params.forEach((p, i) => { if (vars.has(p)) return; if (i < required) throw new SketchError(line, `${name}() : il manque « ${p} ».`); vars.set(p, defaults[i - required]); });
    if (depth >= 60) throw new SketchError(line, 'trop d\'appels imbriqués (récursion).');
    yield* tick();
    const r = yield* callee.body({ vars, fn: callee, depth: depth + 1 });
    return r?.f === 'return' ? r.v : null;
  }
  function postfix(): Expr {
    let e = atom();
    for (;;) {
      const line = peek().line; const base = e;
      if (eat('(')) {
        const args: Expr[] = []; const kw: [string, Expr][] = [];
        while (!eat(')')) {
          if (is('*') || is('**')) throw new SketchError(line, '*args et **kwargs : pas encore pris en charge.');
          if (peek().k === 'id' && peek(1).k === 'op' && peek(1).v === '=') { const k = next().v; next(); kw.push([k, expr()]); } else args.push(expr());
          if (is('for')) throw new SketchError(line, 'les compréhensions ne sont pas encore prises en charge.');
          if (!is(')')) need(',');
        }
        e = { run: function* (f) {
          const callee = yield* base.run(f); const a: Args = []; for (const x of args) a.push(yield* x.run(f));
          const k: Kw = new Map(); for (const [name, x] of kw) k.set(name, yield* x.run(f));
          return yield* invoke(callee, a, k, f.depth, line);
        } };
      } else if (eat('[')) {
        const index = expr(); if (is(':')) throw new SketchError(line, 'les tranches [a:b] ne sont pas encore prises en charge.'); need(']');
        const where = function* (f: Frame) {
          const o = yield* base.run(f); let i = num(yield* index.run(f), line, 'indice');
          const len = o instanceof List ? o.items.length : typeof o === 'string' ? o.length : -1;
          if (len < 0) throw new SketchError(line, `${kindOf(o)} : on ne peut pas y prendre une case.`);
          if (i < 0) i += len;
          if (!Number.isInteger(i) || i < 0 || i >= len) throw new SketchError(line, `case ${i} hors de la liste (0 à ${len - 1}).`);
          return { o: o as List | string, i };
        };
        e = {
          run: function* (f) { const { o, i } = yield* where(f); return typeof o === 'string' ? o[i] : o.items[i]; },
          set: function* (f, v) { const { o, i } = yield* where(f); if (typeof o === 'string' || o.tuple) throw new SketchError(line, 'un texte ou un tuple ne peut pas être modifié.'); o.items[i] = v; },
        };
      } else if (eat('.')) {
        const name = ident();
        e = { run: function* (f) { return member(yield* base.run(f), name, line); } };
      } else return e;
    }
  }
  function fstring(body: string, line: number): Expr {
    const pieces: (string | { e: Expr; spec: string })[] = [];
    const re = /\{\{|\}\}|\{([^{}]*)\}|[{}]|[^{}]+/g;
    for (let m = re.exec(body); m; m = re.exec(body)) {
      if (m[1] !== undefined) {
        const inner = /^((?:[^:"'[\]]|\[[^\]]*\]|"[^"]*"|'[^']*'|!=)*)(?::(.*))?$/.exec(m[1]);
        if (!inner || !inner[1].trim()) throw new SketchError(line, 'accolades vides ou mal écrites dans le f-texte.');
        const saved = { toks: toks.splice(0), at };
        for (const t of lex(inner[1].trim())) toks.push({ ...t, line });
        at = 0;
        const e = exprs(); if (peek().k !== 'nl') throw new SketchError(line, `« ${inner[1]} » mal écrit dans le f-texte.`);
        toks.splice(0); for (const t of saved.toks) toks.push(t); at = saved.at;
        pieces.push({ e, spec: inner[2] ?? '' });
      } else if (m[0] === '{' || m[0] === '}') throw new SketchError(line, 'accolade non refermée dans le f-texte.');
      else pieces.push(m[0] === '{{' ? '{' : m[0] === '}}' ? '}' : m[0]);
    }
    return { run: function* (f) { let s = ''; for (const p of pieces) s = long(s + (typeof p === 'string' ? p : format(yield* p.e.run(f), p.spec, line)), line); return s; } };
  }
  function atom(): Expr {
    const t = next(); const line = t.line;
    if (t.k === 'num') { const n = Number(t.v); return lit(/^0[xXbBoO]/.test(t.v) || !/[.eE]/.test(t.v) ? int(n, line) : new Fl(n)); }
    if (t.k === 'str' || t.k === 'fstr') {
      let e = t.k === 'str' ? lit(t.v) : fstring(t.v, line);
      while (peek().k === 'str' || peek().k === 'fstr') e = both('+', e, atom(), line); // textes collés
      return e;
    }
    if (t.k === 'op' && t.v === '(') {
      if (eat(')')) return lit(new List([], true));
      const e = exprs(); if (is('for')) throw new SketchError(line, 'les compréhensions ne sont pas encore prises en charge.'); need(')'); return e;
    }
    if (t.k === 'op' && t.v === '[') {
      const parts: Expr[] = [];
      while (!eat(']')) { parts.push(expr()); if (is('for')) throw new SketchError(line, 'les compréhensions ne sont pas encore prises en charge.'); if (!is(']')) need(','); }
      return { run: function* (f) { const v: Val[] = []; for (const p of parts) v.push(yield* p.run(f)); return new List(many(v, line)); } };
    }
    if (t.k === 'op' && t.v === '{') throw new SketchError(line, 'les dictionnaires et ensembles { } ne sont pas encore pris en charge.');
    if (t.k === 'id') {
      if (t.v === 'True' || t.v === 'False') return lit(t.v === 'True');
      if (t.v === 'None') return lit(null);
      if (UNSUPPORTED.has(t.v)) throw new SketchError(line, `« ${t.v} » n'est pas encore pris en charge.`);
      if (!RESERVED.has(t.v)) return named(t.v, line);
    }
    throw new SketchError(line, t.k === 'indent' ? 'indentation inattendue.' : `« ${t.v || 'fin de ligne'} » inattendu.`);
  }

  // ---------- Instructions ----------
  const run = (list: Stmt[]): Stmt => function* (f) { for (const s of list) { const r = yield* s(f); if (r) return r; } return null; };
  function suite(): Stmt {
    need(':');
    if (peek().k !== 'nl') return run(line()); // « if x: y = 1 »
    next(); if (peek().k !== 'indent') throw new SketchError(peek().line, 'un bloc indenté est attendu.');
    next(); const list: Stmt[] = [];
    while (peek().k !== 'dedent' && peek().k !== 'end') list.push(...statement());
    next(); return run(list);
  }
  const inLoop = (): Stmt => { loops++; try { return suite(); } finally { loops--; } };
  function statement(): Stmt[] {
    const t = peek(); const where = t.line;
    if (t.k === 'indent') throw new SketchError(where, 'indentation inattendue.');
    if (t.k === 'op' && t.v === '@') throw new SketchError(where, 'les décorateurs ne sont pas encore pris en charge.');
    if (t.k !== 'id') return line();
    if (t.v === 'if') {
      next(); const cases: [Expr, Stmt][] = [[expr(), suite()]];
      while (eat('elif')) cases.push([expr(), suite()]);
      const other = eat('else') ? suite() : null;
      return [function* (f) { for (const [c, body] of cases) if (truth(yield* c.run(f))) return yield* body(f); return other ? yield* other(f) : null; }];
    }
    if (t.v === 'while') {
      next(); const cond = expr(); const body = inLoop(); if (is('else')) throw new SketchError(peek().line, '« else » après une boucle : pas encore pris en charge.');
      return [function* (f) {
        for (;;) { yield* tick(); if (!truth(yield* cond.run(f))) return null; const r = yield* body(f); if (r?.f === 'break') return null; if (r?.f === 'return') return r; }
      }];
    }
    if (t.v === 'for') {
      next(); const names = [postfix()]; while (eat(',')) names.push(postfix());
      const into = names.length === 1 ? names[0] : tuple(names); const set = target(into, where);
      marks(...into.names ?? []);
      need('in'); const source = exprs(); const body = inLoop(); if (is('else')) throw new SketchError(peek().line, '« else » après une boucle : pas encore pris en charge.');
      return [function* (f) {
        const s = yield* source.run(f);
        const list = s instanceof Range ? null : s instanceof List ? s.items : items(s, where);
        for (let i = 0; i < (list ? list.length : rangeLen(s as Range)); i++) {
          yield* tick(); yield* set(f, list ? list[i] : (s as Range).a + i * (s as Range).s);
          const r = yield* body(f); if (r?.f === 'break') break; if (r?.f === 'return') return r;
        }
        return null;
      }];
    }
    if (t.v === 'def') {
      next(); if (fnNames) throw new SketchError(where, 'une fonction dans une fonction : pas encore pris en charge.');
      const name = ident(); need('('); const params: string[] = []; const defaults: Expr[] = [];
      while (!eat(')')) {
        if (is('*') || is('**')) throw new SketchError(where, '*args et **kwargs : pas encore pris en charge.');
        params.push(ident()); if (eat('=')) defaults.push(expr()); else if (defaults.length) throw new SketchError(where, 'les paramètres avec valeur par défaut se mettent à la fin.');
        if (!is(')')) need(',');
      }
      const names = { locals: new Set(params), globals: new Set<string>() };
      fnNames = names; const outer = loops; loops = 0;
      const body = suite(); fnNames = null; loops = outer;
      return [function* (f) {
        const values: Val[] = []; for (const d of defaults) values.push(yield* d.run(f));
        assignName(f, name, new Func(name, params, values, body, names.locals, names.globals)); return null;
      }];
    }
    if (t.v === 'try') {
      next(); const body = suite();
      while (eat('except')) { // seul l'arrêt au clavier est prévu : il n'arrive pas dans la simulation
        if (!eat('KeyboardInterrupt')) throw new SketchError(where, 'seul « except KeyboardInterrupt » est pris en charge pour l\'instant.');
        if (eat('as')) ident();
        suite();
      }
      const last = eat('finally') ? suite() : null;
      return [function* (f) { const r = yield* body(f); return (last ? yield* last(f) : null) ?? r; }];
    }
    return line();
  }
  // instructions simples d'une ligne, séparées par « ; »
  function line(): Stmt[] {
    const out: Stmt[] = [];
    do { if (peek().k === 'nl') break; out.push(simple()); } while (eat(';'));
    if (peek().k !== 'nl') {
      const bad = peek();
      throw new SketchError(bad.line, UNSUPPORTED.has(toks[at - 1]?.v) ? `« ${toks[at - 1].v} » n'est pas encore pris en charge.` : `« ${bad.v} » inattendu.`);
    }
    next(); return out;
  }
  function importName(): Native {
    const where = peek().line; const name = ident();
    if (!MODULES.has(name)) throw new SketchError(where, `module « ${name} » pas encore pris en charge (machine, time, random).`);
    return modules.get(name)!;
  }
  function simple(): Stmt {
    const where = peek().line;
    if (eat('pass')) return function* () { return null; };
    if (is('break') || is('continue')) { const f = next().v as 'break' | 'continue'; if (!loops) throw new SketchError(where, `« ${f} » hors d'une boucle.`); return function* () { return { f }; }; }
    if (eat('return')) {
      if (!fnNames) throw new SketchError(where, '« return » hors d\'une fonction.');
      const e = peek().k === 'nl' || is(';') ? null : exprs();
      return function* (f) { return { f: 'return', v: e ? yield* e.run(f) : null }; };
    }
    if (eat('global')) { do { const name = ident(); fnNames?.globals.add(name); } while (eat(',')); return function* () { return null; }; }
    if (eat('import')) {
      const list: [string, Native][] = [];
      do { const name = peek().v; const m = importName(); const as = eat('as') ? ident() : name; marks(as); list.push([as, m]); } while (eat(','));
      return function* (f) { for (const [n, m] of list) assignName(f, n, m); return null; };
    }
    if (eat('from')) {
      const m = importName(); need('import');
      const all = eat('*'); const list: [string, Val][] = [];
      if (all) for (const [k, v] of m.attrs!) { marks(k); list.push([k, v]); }
      else {
        const paren = eat('(');
        do {
          if (paren && is(')')) break;
          const name = ident(); const v = m.attrs!.get(name); if (v === undefined) throw new SketchError(where, `« ${name} » n'est pas encore pris en charge dans ${m.name}.`);
          const as = eat('as') ? ident() : name; marks(as); list.push([as, v]);
        } while (eat(','));
        if (paren) need(')');
      }
      return function* (f) { for (const [n, v] of list) assignName(f, n, v); return null; };
    }
    const a = exprs();
    if (is('=')) {
      const targets: Expr[] = []; let value = a;
      while (eat('=')) { marks(...value.names ?? []); targets.push(value); value = exprs(); }
      const sets = targets.map(x => target(x, where));
      return function* (f) { yield* tick(); const v = yield* value.run(f); for (const set of sets) yield* set(f, v); return null; };
    }
    if (peek().k === 'op' && /^(\*\*|\/\/|<<|>>|[-+*/%&|^])=$/.test(peek().v)) {
      marks(...a.names ?? []);
      const op = next().v.slice(0, -1); const set = target(a, where); const rhs = exprs(); const value = both(op, a, rhs, where);
      return function* (f) { yield* tick(); yield* set(f, yield* value.run(f)); return null; };
    }
    return function* (f) { yield* tick(); yield* a.run(f); return null; };
  }

  const program: Stmt[] = [];
  while (peek().k !== 'end') program.push(...statement());

  return function* (hardware: Hardware) {
    hw = hardware; globals = new Map(); ops = 0;
    yield* run(program)({ vars: globals, fn: null, depth: 0 });
  };
}
