// Coloration du programme (C++ Arduino ou MicroPython) : des morceaux [classe, texte], rangés par ligne. Aucune dépendance.
export type Span = [cls: '' | 'com' | 'str' | 'num' | 'kw' | 'fn', text: string];

const words = (s: string) => new Set(s.split(' '));
const CPP = {
  // commentaire | texte | nombre | mot | directive ; un commentaire ou un texte non refermé court jusqu'au bout
  re: /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(\b\d[\w.]*)|([A-Za-z_]\w*)|(#[ \t]*[A-Za-z]+)/g,
  kw: words('void int long short byte word float double bool boolean char String unsigned signed const static volatile uint8_t int8_t uint16_t int16_t uint32_t int32_t size_t if else for while do return break continue switch case default struct class true false HIGH LOW INPUT OUTPUT INPUT_PULLUP LED_BUILTIN Servo'),
  fn: words('setup loop pinMode digitalWrite digitalRead analogRead analogWrite delay delayMicroseconds millis micros tone noTone map constrain min max abs random Serial'),
};
const PY = {
  re: /(#[^\n]*)|([rfbRFB]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(\b\d[\w.]*)|([A-Za-z_]\w*)/g,
  kw: words('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'),
  fn: words('print range len int float str bool abs min max round sum list tuple machine time random Pin PWM ADC sleep sleep_ms sleep_us ticks_ms ticks_diff randint'),
};

export function highlight(src: string, py: boolean): Span[][] {
  const { re, kw, fn } = py ? PY : CPP;
  const lines: Span[][] = [[]];
  const push = (cls: Span[0], text: string) => text.split('\n').forEach((part, i) => {
    if (i) lines.push([]);
    if (part) lines[lines.length - 1].push([cls, part]);
  });
  let at = 0;
  for (const m of src.matchAll(re)) {
    push('', src.slice(at, m.index));
    push(m[1] ? 'com' : m[2] ? 'str' : m[3] ? 'num' : m[4] ? (kw.has(m[4]) ? 'kw' : fn.has(m[4]) ? 'fn' : '') : 'kw', m[0]);
    at = m.index + m[0].length;
  }
  push('', src.slice(at));
  return lines;
}

// Numéro de ligne d'un message d'erreur des interpréteurs (« Ligne 3 : … »), 0 sinon.
export const errorLine = (message?: string) => +(/^(?:Ligne|Line|Zeile|Linha|Línea|Mstari|السطر) (\d+)/.exec(message ?? '')?.[1] ?? 0);
