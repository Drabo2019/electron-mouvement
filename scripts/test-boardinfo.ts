// Fiches des cartes : données complètes dans les deux langues, cartes de l'atelier bien reliées, comparatif cohérent.
import assert from 'node:assert/strict';
import { BOARDS } from '../src/core/boards';
import { INFO } from '../src/core/boardinfo';
import fr from '../src/i18n/fr';
import en from '../src/i18n/en';
import de from '../src/i18n/de';
import pt from '../src/i18n/pt';
import ar from '../src/i18n/ar';
import sw from '../src/i18n/sw';

assert.equal(INFO.length, 9); assert.equal(new Set(INFO.map(b => b.id)).size, 9);
for (const b of INFO) {
  for (const k of Object.values(b.specs)) assert.ok(k && k.length > 0, b.id);
  for (const l of ['fr', 'en'] as const) {
    const t = b.text[l]; assert.ok(t.intro.length > 30, `${b.id} ${l} intro`);
    for (const f of ['strengths', 'pitfalls', 'pins', 'ideas'] as const) assert.ok(t[f].length >= 3 && t[f].every(s => s.length > 8), `${b.id} ${l} ${f}`);
  }
  for (const f of ['strengths', 'pitfalls', 'pins', 'ideas'] as const) assert.equal(b.text.fr[f].length, b.text.en[f].length, `${b.id} ${f} : même nombre de lignes fr/en`);
  if (b.sim) assert.ok(BOARDS[b.sim], `${b.id} : carte de l'atelier ${b.sim}`);
  if (b.code) assert.ok(b.code.code.includes('\n'), b.id);
}
// les 5 cartes de l'atelier ont une fiche, et les 4 autres sont des fiches seules
assert.deepEqual(Object.keys(BOARDS).sort(), INFO.filter(b => b.sim).map(b => b.sim!).sort());
// la logique de la fiche correspond à la tension de la carte simulée
for (const b of INFO.filter(b => b.sim)) assert.equal(b.specs.logic, BOARDS[b.sim!].volts === 5 ? '5 V' : '3,3 V', b.id);
// textes d'interface présents dans les trois langues avec clés identiques
for (const k of Object.keys(fr).filter(k => k.startsWith('bd_') || k === 'tab_boards')) { assert.ok(k in en && k in de, k); }
// fiches traduites (de, pt, ar, sw) : toutes les cartes, mêmes longueurs de listes que l'anglais, pas de texte resté en anglais ou en français
for (const [n, d] of Object.entries({ de, pt, ar, sw })) {
  for (const b of INFO) {
    const t = d.bi.b?.[b.id]; assert.ok(t, `${n} ${b.id}`); assert.ok(t.intro.length > 30 && t.intro !== b.text.en.intro, `${n} ${b.id} intro`);
    for (const f of ['strengths', 'pitfalls', 'pins', 'ideas'] as const) { assert.equal(t[f].length, b.text.en[f].length, `${n} ${b.id} ${f}`); t[f].forEach((s, i) => assert.ok(s !== b.text.en[f][i] && s !== b.text.fr[f][i], `${n} ${b.id} ${f}[${i}] non traduit`)); }
  }
  for (const k of ['to', 'none', 'cores', 'microSD card', 'bytes', 'usable', 'max', '-bit', 'Espressif (carte DOIT)', 'RB0 en sortie']) assert.ok(d.bi.m?.[k], `${n} mot ${k}`);
}
console.log('fiches cartes : OK');
