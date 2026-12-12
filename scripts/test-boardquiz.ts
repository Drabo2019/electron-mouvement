// Quiz « trouve la pièce » : zones valides (dans le dessin, sans chevauchement), règle de score, indices.
import assert from 'node:assert/strict';
import { INFO } from '../src/core/boardinfo';
import { QUIZ, click, hint, next, pickIds, skip, start, where } from '../src/core/boardquiz';
import fr from '../src/i18n/fr';
import en from '../src/i18n/en';
import de from '../src/i18n/de';

for (const b of INFO) {
  const g = QUIZ[b.id]; assert.ok(g, b.id); assert.ok(g.parts.length >= 6, `${b.id} : au moins 6 zones`);
  assert.equal(new Set(g.parts.map(p => p.id)).size, g.parts.length, `${b.id} : identifiants uniques`);
  for (const p of g.parts) {
    assert.ok(p.w > 0 && p.h > 0 && p.x >= 0 && p.y >= 0 && p.x + p.w <= g.w && p.y + p.h <= g.h, `${b.id}/${p.id} dans le dessin`);
    assert.ok(p.n[0] && p.n[1] && p.d[0].length > 15 && p.d[1].length > 15, `${b.id}/${p.id} textes`);
    assert.ok(/^(le |la |les |l'|un )/.test(p.n[0]) || /^(la|le|les|l')/.test(p.n[0]), `${b.id}/${p.id} « ${p.n[0]} »`);
    assert.ok(/^the /.test(p.n[1]) || /^pin \d/.test(p.n[1]), `${b.id}/${p.id} « ${p.n[1]} »`);
  }
  for (const [i, a] of g.parts.entries()) for (const c of g.parts.slice(i + 1))
    assert.ok(a.x + a.w <= c.x || c.x + c.w <= a.x || a.y + a.h <= c.y || c.y + c.h <= a.y, `${b.id} : ${a.id} chevauche ${c.id}`);
}

// tirage : 6 zones distinctes, reproductible avec un générateur fixé
const g = QUIZ.uno; const ids = pickIds(g.parts, 6); assert.equal(ids.length, 6); assert.equal(new Set(ids).size, 6);
let s = 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; assert.deepEqual(pickIds(g.parts, 6, rnd), (s = 1, pickIds(g.parts, 6, rnd)));
assert.equal(pickIds(QUIZ.pic.parts, 10).length, QUIZ.pic.parts.length, 'jamais plus que les zones disponibles');

// score : juste du premier coup = 1 point ; erreur, indice ou abandon = 0 ; un point ne se gagne qu'une fois
let r = start(['mcu', 'usb', 'reg', 'jack']);
let o = click(r, 'mcu'); assert.ok(o.ok); r = o.run; assert.equal(r.score, 1);
assert.equal(click(r, 'mcu').run.score, 1, 'déjà répondu');
r = next(r); o = click(r, 'reg'); assert.ok(!o.ok); r = o.run; assert.equal(r.miss, 1); o = click(r, 'usb'); assert.ok(o.ok); r = o.run; assert.equal(r.score, 1, 'erreur avant : pas de point');
r = next(r); assert.equal(r.miss, 0); r = hint(r); o = click(r, 'reg'); assert.ok(o.ok); r = o.run; assert.equal(r.score, 1, 'avec indice : pas de point');
r = next(r); r = skip(r); assert.ok(r.revealed); assert.equal(r.score, 1); r = next(r); assert.ok(r.done); assert.equal(r.score, 1);
assert.equal(next(start(['mcu'])).i, 0, 'on ne passe pas à la suite sans avoir répondu');

// indices de position
assert.equal(where(QUIZ.uno.parts.find(p => p.id === 'usb')!, QUIZ.uno, 'fr'), 'en haut, à gauche');
assert.equal(where(QUIZ.uno.parts.find(p => p.id === 'mcu')!, QUIZ.uno, 'en'), 'in the centre of the board');
assert.equal(where(QUIZ.esp32.parts.find(p => p.id === 'antenna')!, QUIZ.esp32, 'en'), 'in the middle, on the right');

for (const k of Object.keys(fr).filter(k => k.startsWith('bq_'))) assert.ok(k in en && k in de, k);
console.log('quiz cartes : OK');
