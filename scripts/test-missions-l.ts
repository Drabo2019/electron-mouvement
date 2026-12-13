// Chaque traduction de mission doit suivre la structure du français : mêmes étapes, mêmes aides, mêmes options de quiz.
import { MISSIONS } from '../src/core/missions';
import { MISSIONS_L, localStart } from '../src/core/missionsL';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { trAr } from '../src/core/errAr';
import { trDe } from '../src/core/errDe';
import { trPt } from '../src/core/errPt';
import { trSw } from '../src/core/errSw';
import { trEn } from '../src/core/errEn';
import { trEs } from '../src/core/errEs';
import { DOCS_TITLES } from '../src/ui/docsTitles';
import { LIB } from '../src/core/library';
import pt from '../src/i18n/pt';
import sw from '../src/i18n/sw';
import en from '../src/i18n/en';
import de from '../src/i18n/de';
import ar from '../src/i18n/ar';
import es from '../src/i18n/es';
import fr from '../src/i18n/fr';
let bad = 0;
for (const [lang, all] of Object.entries(MISSIONS_L)) for (const m of MISSIONS) {
  const L = all[m.id]; const err = (s: string) => { bad++; console.log(`✗ ${lang}/${m.id}: ${s}`); };
  if (!L) { err('manquante'); continue; }
  if (L.steps.length !== m.steps.length) err(`${L.steps.length} étapes au lieu de ${m.steps.length}`);
  m.steps.forEach((s, i) => { if (!L.steps[i]?.[0]) err(`étape ${i + 1} sans texte`); if (!!s.help !== !!L.steps[i]?.[1]) err(`étape ${i + 1} : aide ${s.help ? 'manquante' : 'en trop'}`); });
  if (L.quiz.options.length !== m.quiz.options.length) err('options du quiz');
  if (!L.goal || !L.quiz.q || !L.quiz.why) err('texte vide');
}
// circuit de départ : titre traduit, notes seulement si le français en a, consigne du programme remplacée, reste du programme intact
for (const lang of Object.keys(MISSIONS_L)) for (const m of MISSIONS) {
  const fr = m.start(), c = localStart(m.start(), m.id, lang); const err = (x: string) => { bad++; console.log(`✗ départ ${lang}/${m.id}: ${x}`); };
  if (c.title === fr.title) err('titre inchangé');
  if (!!c.notes !== !!fr.notes || (fr.notes && c.notes === fr.notes)) err('notes');
  const code = (x: typeof fr) => x.parts.find(p => p.type === 'uno')?.props.code as string | undefined;
  if (code(fr)) { const [a, b] = [code(fr)!, code(c)!]; if (a.split('\n').slice(0).filter((l, i) => l !== b.split('\n')[i]).length !== 1) err('consigne du programme'); }
  if (JSON.stringify(c.wires) !== JSON.stringify(fr.wires) || c.parts.length !== fr.parts.length) err('circuit modifié');
}
// noms du catalogue : mêmes pièces dans les six langues, toutes connues de la bibliothèque, aucune vide
const a = Object.keys(pt.part_names).sort();
for (const [l, d] of Object.entries({ fr, sw, en, de, ar, es })) if (Object.keys(d.part_names).sort().join() !== a.join()) { bad++; console.log('✗ noms de pièces : pt et', l, 'diffèrent'); }
for (const k of a) if (fr.part_names[k] !== LIB[k]?.name) { bad++; console.log('✗ nom français différent de la bibliothèque :', k); }
for (const k of a) if (!LIB[k] || ![fr, pt, sw, en, de, ar, es].every(d => d.part_names[k])) { bad++; console.log('✗ nom de pièce', k); }
for (const k of ['resistor', 'capacitor', 'led', 'diode', 'battery', 'ground', 'button', 'npn', 'relay', 'potentiometer', 'buzzer', 'servo', 'motor', 'dip8', 'connector4']) if (!a.includes(k)) { bad++; console.log('✗ nom manquant', k); }
// titres de la documentation : une entrée pour chaque note du vault, dans chaque langue traduite
const notes = readdirSync(existsSync('docs') ? 'docs' : '../vault').filter(f => f.endsWith('.md') && !/-(en|de|pt|ar|sw|es)\.md$/.test(f)).map(f => f.slice(0, -3));
for (const lang of ['fr', 'en', 'de', 'ar', 'pt', 'sw', 'es']) for (const n of notes) if (!DOCS_TITLES[lang]?.[n]) { bad++; console.log(`✗ titre ${lang}/${n} manquant`); }
for (const lang of ['fr', 'en', 'de', 'ar', 'pt', 'sw', 'es']) for (const n of Object.keys(DOCS_TITLES[lang]!)) if (!notes.includes(n)) { bad++; console.log(`✗ titre ${lang}/${n} sans note`); }
// Messages d'erreur des interpréteurs : chaque message français écrit dans sketch.ts / python.ts doit avoir sa traduction arabe.
for (const f of ['sketch', 'python']) {
  const src = readFileSync(`src/core/${f}.ts`, 'utf8');
  for (const m of src.matchAll(/SketchError\((?:[^,()]|\([^()]*\))+?, ((?:`(?:[^`\\]|\\.)*`|'(?:[^'\\]|\\.)*'))/g)) {
    const raw = m[1].slice(1, -1).replace(/\\'/g, "'").replace(/\$\{[^}]*\}/g, (x) => /kindOf/.test(x) ? 'nombre' : /n\b|i\b|len|pin/.test(x) ? '3' : 'x');
    if (!/[a-z]/i.test(raw) || /\$\{/.test(m[1]) && /\?/.test(m[1])) continue;
    const out = trAr(`Ligne 4 : ${raw}`);
    if (!out.startsWith('السطر 4 : ') || !/[\u0600-\u06FF]/.test(out.slice(10)) || /\b(pas|il manque|attendu|n'est|hors|est)\b/.test(out)) { bad++; console.log(`✗ erreur sans traduction arabe (${f}) : ${raw} → ${out}`); }
    const pt = trPt(`Ligne 4 : ${raw}`);
    if (!pt.startsWith('Linha 4: ') || /\b(pas|il manque|attendu|n'est|hors|encore|inconnue?|sur|une?|des)\b/.test(pt) || pt === `Ligne 4 : ${raw}`) { bad++; console.log(`✗ erreur sans traduction portugaise (${f}) : ${raw} → ${pt}`); }
    const sw = trSw(`Ligne 4 : ${raw}`);
    if (!sw.startsWith('Mstari 4: ') || /\b(pas|il manque|attendu|n'est|hors|est|encore|inconnue?|sur|une?|des)\b/.test(sw) || sw === `Ligne 4 : ${raw}`) { bad++; console.log(`✗ erreur sans traduction swahilie (${f}) : ${raw} → ${sw}`); }
    const en = trEn(`Ligne 4 : ${raw}`);
    if (!en.startsWith('Line 4: ') || /\b(pas|il manque|attendu|n'est|hors|est|encore|inconnue?|sur|une?|des)\b/.test(en) || en === `Ligne 4 : ${raw}`) { bad++; console.log(`✗ erreur sans traduction anglaise (${f}) : ${raw} → ${en}`); }
    const es = trEs(`Ligne 4 : ${raw}`);
    if (!es.startsWith('Línea 4: ') || /\b(pas|il manque|attendu|n'est|hors|encore|inconnue?|sur|une|des)\b/.test(es) || es === `Ligne 4 : ${raw}`) { bad++; console.log(`✗ erreur sans traduction espagnole (${f}) : ${raw} → ${es}`); }
    const de = trDe(`Ligne 4 : ${raw}`);
    if (!de.startsWith('Zeile 4: ') || /\b(pas|il manque|attendu|n'est|hors|est|encore|inconnue?|sur|une?)\b/.test(de) || de === `Ligne 4 : ${raw}`) { bad++; console.log(`✗ erreur sans traduction allemande (${f}) : ${raw} → ${de}`); }
  }
}
// Autres messages (fichiers, modules, carte, IA, import/export, simulation, DRC, plaque) : même exigence.
const OTHERS = ['ai/assistant', 'community/pack', 'core/catalog', 'core/engines', 'core/firmware', 'core/modules', 'core/wokwi', 'core/pcb', 'core/breadboard', 'export/kicad',
  'import/kicad', 'import/sexpr', 'modules/easyeda', 'hw/flash', 'hw/session', 'hw/transports', 'sim/solver', 'sim/index', 'sim/netlist'];
let others = 0;
for (const f of OTHERS) {
  const src = readFileSync(`src/${f}.ts`, 'utf8');
  for (const m of src.matchAll(/(?:new Error|warnings\.push|out\.push)\(((?:`(?:[^`\\]|\\.)*`|'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"))/g)) {
    const raw = m[1].slice(1, -1).replace(/\\'/g, "'").replace(/\$\{[^}]*\}/g, (x) => /length|status|toFixed|\*|counts|skipped|added|max|\bn\b|pinsAbs|want|\bv\b/.test(x) ? '5' : 'R1');
    if (!/ /.test(raw) || /^\s*\(/.test(raw) || /^(pin inconnue|à venir|R1 Reçu|MicroPython)/.test(raw) || /( |\(|: )$/.test(raw)) continue;
    others++;
    const out = trAr(raw);
    if (out === raw || !/[\u0600-\u06FF]/.test(out)) { bad++; console.log(`✗ message sans traduction arabe (${f}) : ${raw}`); }
    const pt = trPt(raw);
    if (pt === raw && !/^(MicroPython|R1)/.test(raw)) { bad++; console.log(`✗ message sans traduction portugaise (${f}) : ${raw}`); }
    const sw = trSw(raw);
    if (sw === raw && !/^(MicroPython|R1)/.test(raw)) { bad++; console.log(`✗ message sans traduction swahilie (${f}) : ${raw}`); }
    const en = trEn(raw);
    if (en === raw && !/^(MicroPython|R1)/.test(raw)) { bad++; console.log(`✗ message sans traduction anglaise (${f}) : ${raw}`); }
    const es = trEs(raw);
    if (es === raw && !/^(MicroPython|R1)/.test(raw)) { bad++; console.log(`✗ message sans traduction espagnole (${f}) : ${raw}`); }
    const de = trDe(raw);
    if (de === raw && !/^(MicroPython|R1)/.test(raw)) { bad++; console.log(`✗ message sans traduction allemande (${f}) : ${raw}`); }
  }
}
console.log(`  ${others} autres messages vérifiés`);
if (bad) process.exit(1);
console.log('✓ missions pt/sw/es cohérentes avec le français');
