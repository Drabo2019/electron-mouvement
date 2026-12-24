// Interprète de sketch : exécution, types du C++, erreurs à la bonne ligne, et aucune évasion vers JavaScript.
import assert from 'node:assert/strict';
import { SketchError, compile, runner } from '../src/core/sketch';

function run(src: string, ms = 0, opt = {}, read: (p: number) => number = () => 0) {
  let out = ''; const log: [number, number, number][] = []; let r!: ReturnType<typeof runner>;
  r = runner(compile(src, opt), { pinMode: () => {}, write: (p, v) => log.push([r.now(), p, v]), read, print: s => { out += s; } });
  r.advance(ms);
  return { out, log, r };
}
const setup = (body: string, top = '', opt = {}) => run(`${top}\nvoid setup() {\n${body}\n}\nvoid loop() { delay(1000); }`, 0, opt).out;
const fails = (src: string, line: number, text: RegExp) => assert.throws(() => run(src, 10), (e: Error) => { assert.ok(e instanceof SketchError, String(e)); assert.equal(e.line, line, e.message); assert.match(e.message, text); return true; });

// le programme de la capture : deux LED en alternance
const blink = `#define LED 2
#define LED2 4
void setup() {
  pinMode(LED, OUTPUT);
  pinMode(LED2, OUTPUT);
}
void loop() {
  digitalWrite(LED, HIGH);
  digitalWrite(LED2, LOW);
  delay(500);
  digitalWrite(LED, LOW);
  digitalWrite(LED2, HIGH);
  delay(500);
}`;
assert.deepEqual(run(blink, 1200).log, [[0, 2, 1], [0, 4, 0], [500, 2, 0], [500, 4, 1], [1000, 2, 1], [1000, 4, 0]]);

// types, opérateurs, tableaux, fonctions, portées, static
assert.equal(setup('Serial.begin(9600); Serial.println(7 / 2); Serial.println(7 / 2.0); Serial.print(-7 % 3);'), '3\n3.50\n-1');
assert.equal(setup('int p[] = {2, 4, 5}; int n = sizeof(p) / sizeof(p[0]); for (int i = 0; i < n; i++) { Serial.print(p[i]); } p[1] += 10; Serial.print(p[1]);'), '24514');
assert.equal(setup('byte b = 255; b++; char c = \'A\'; String s = "x"; s += 5; s = s + c; Serial.print(b); Serial.print(c); Serial.print(" "); Serial.print(s);'), '0A x5A');
assert.equal(setup('int x = 32767; x++; Serial.print(x);', '', { intBits: 16 }), '-32768');
assert.equal(setup('Serial.print(255, HEX); Serial.print(" "); Serial.print(3.14159, 3); Serial.print(" "); Serial.print((int)9.9);'), 'FF 3.142 9');
assert.equal(setup('Serial.print(fact(5)); Serial.print(compte()); Serial.print(compte());', 'int fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }\nint compte(void) { static int k = 0; return ++k; }'), '12012');
assert.equal(setup('int i = 0; do { i++; if (i == 2) continue; if (i == 4) break; Serial.print(i); } while (i < 10);'), '13');
assert.equal(setup('Serial.print(map(512, 0, 1023, 0, 255)); Serial.print(" "); Serial.print(constrain(12, 0, 10)); Serial.print(" "); Serial.print(max(1, 2) / 4);'), '127 10 0');
assert.equal(setup('int x = 1; { int x = 2; Serial.print(x); } Serial.print(x);'), '21');

// entrée, millis, boucle sans delay : ne bloque pas
let level = 1;
const read = run('int n = 0;\nvoid setup() { pinMode(15, INPUT_PULLUP); }\nvoid loop() { digitalWrite(2, !digitalRead(15)); delay(10); }', 5, {}, () => level);
level = 0; read.r.advance(10);
assert.deepEqual(read.log.map(x => x[2]), [0, 1]);
const t0 = Date.now(); run('void setup() {}\nvoid loop() { while (true) {} }', 50); assert.ok(Date.now() - t0 < 2000);
assert.equal(run('unsigned long t = 0;\nvoid setup() {}\nvoid loop() { if (millis() - t >= 100) { t = millis(); Serial.print("."); } delay(1); }', 350).out, '...');

// erreurs claires, à la bonne ligne
fails('void setup() {\n  pinMode(2, OUTPUT)\n}\nvoid loop() {}', 2, /« ; » attendu/);
fails('void setup() {\n  digitalWrit(2, 1);\n}\nvoid loop() {}', 2, /inconnue/);
fails('#include <WiFi.h>\nvoid setup() {}\nvoid loop() {}', 1, /bibliothèque non prise/);
fails('void setup() {}', 1, /void loop/);
fails('int a[2];\nvoid setup() {\n a[2] = 1;\n}\nvoid loop() {}', 3, /hors du tableau/);
fails('const int L = 2;\nvoid setup() { L = 3; }\nvoid loop() {}', 2, /constante/);
fails('void f() { f(); }\nvoid setup() { f(); }\nvoid loop() {}', 1, /récursion/);

// rien de JavaScript n'est accessible
for (const bad of ['constructor', 'Serial.constructor("x")', 'process.exit(1)', 'globalThis', 'toString()', 'int a[1]; a["constructor"]', '__proto__', 'eval("1")', 'String s = "a"; s.constructor', 'fetch("x")'])
  assert.throws(() => run(`void setup() { ${bad}; }\nvoid loop() {}`, 10), SketchError, bad);
console.log('tests sketch OK');
