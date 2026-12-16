// Onglet code : le programme de la carte, ses erreurs, le moniteur série et les fichiers à télécharger.
import Salon from './Salon';
import type { Lang } from '../i18n';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BOARDS } from '../core/boards';
import type { Circuit } from '../core/circuit';
import { errorLine, highlight } from '../core/highlight';
import { isReal } from '../core/engines';
import { boardParts, codeOf, compileFor, isPython } from '../core/mcu';
import type { Dict } from '../i18n';
import CodeAssist from './CodeAssist';
import RealChip from './RealChip';
import WebPage from './WebPage';
import { tr } from '../core/errLang';

const save = (name: string, data: BlobPart, type: string) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; a.click(); URL.revokeObjectURL(a.href); };

export default function CodePanel({ t, circuit, setCircuit, apply, serial, error, selected }: { t: Dict; circuit: Circuit; setCircuit: (c: Circuit) => void; apply: (c: Circuit) => void /* avec « annuler » */; serial?: string; error?: string; selected?: number }) {
  const boards = boardParts(circuit);
  const [id, setId] = useState(boards[0]?.id); const [note, setNote] = useState<string[]>([]);
  useEffect(() => { if (boards.some(p => p.id === selected)) setId(selected!); }, [selected]);
  const board = boards.find(p => p.id === id) ?? boards[0];
  const code = board ? codeOf(board) : ''; const py = !!board && isPython(board);
  const real = !!board && isReal(board); // puce émulée : les limites de l'interpréteur ne s'appliquent plus
  const bad = useMemo(() => { if (!board || real) return ''; try { compileFor(board); return ''; } catch (e) { return (e as Error).message; } }, [board?.type, py, real, code, t]);
  const lines = useMemo(() => highlight(code, py), [code, py]);
  // l'erreur d'exécution ne dit pas de quelle carte elle vient : on ne la situe que s'il n'y en a qu'une
  const at = errorLine(bad || (boards.length === 1 ? error : ''));
  const gutter = useRef<HTMLPreElement>(null); const paint = useRef<HTMLPreElement>(null); const area = useRef<HTMLTextAreaElement>(null); const out = useRef<HTMLPreElement>(null);
  useEffect(() => { if (out.current) out.current.scrollTop = out.current.scrollHeight; }, [serial]);
  if (!board) return null;
  const set = (props: Record<string, string>) => setCircuit({ ...circuit, parts: circuit.parts.map(p => p.id === board.id ? { ...p, props: { ...p.props, ...props } } : p) });
  const edit = (text: string) => set(py ? { py: text } : { code: text });
  const { noSim, wokwi: onWokwi } = BOARDS[board.type];
  const file = py ? 'main.py' : noSim ? 'main.c' : 'sketch.ino';
  const goTo = () => { const x = area.current; if (!x || !at) return; const start = code.split('\n').slice(0, at - 1).join('\n').length + (at > 1 ? 1 : 0); x.focus(); x.setSelectionRange(start, start + (code.split('\n')[at - 1]?.length ?? 0)); x.scrollTop = Math.max(0, (at - 4) * parseFloat(getComputedStyle(x).lineHeight)); };
  // la couche colorée et les numéros suivent le défilement de la zone de saisie
  const follow = (x: HTMLTextAreaElement) => { (gutter.current!.firstChild as HTMLElement).style.transform = `translateY(${-x.scrollTop}px)`; (paint.current!.firstChild as HTMLElement).style.transform = `translate(${-x.scrollLeft}px, ${-x.scrollTop}px)`; };
  const name = (circuit.title || 'sketch').replace(/[^\p{L}\p{N}_-]+/gu, '_');
  const wokwi = async () => {
    const [{ exportWokwi }, { zip }] = await Promise.all([import('../core/wokwi'), import('../export/gerber')]);
    const r = exportWokwi(circuit); setNote(r.warnings); save(`${name}-wokwi.zip`, zip(r.files) as BlobPart, 'application/zip');
  };
  return <div className="code">
    <Salon id="code" name={t.code} t={t} lang={document.documentElement.lang as Lang} closed />
    {boards.length > 1 ? <select aria-label={t.code} value={board.id} onChange={e => setId(+e.target.value)}>{boards.map(p => <option key={p.id} value={p.id}>{p.label} · {BOARDS[p.type].name}</option>)}</select>
      : <strong>{board.label} · {BOARDS[board.type].name}</strong>}
    {BOARDS[board.type].py && <select aria-label={t.code_lang} value={py ? 'py' : 'cpp'} onChange={e => set({ lang: e.target.value })}><option value="cpp">C++ (Arduino)</option><option value="py">MicroPython</option></select>}
    <div className="editor">
      <pre ref={gutter} className="nums" aria-hidden="true"><code>{lines.map((_, i) => <span key={i} className={at === i + 1 ? 'bad' : undefined}>{i + 1}</span>)}</code></pre>
      <div className="src">
      <pre ref={paint} aria-hidden="true"><code>{lines.map((l, i) => <span key={i} className={at === i + 1 ? 'bad' : undefined}>{l.map(([cls, text], k) => cls ? <b key={k} className={cls}>{text}</b> : text)}</span>)}</code></pre>
      <textarea ref={area} aria-label={t.code} value={code} spellCheck={false} autoCapitalize="off" autoComplete="off" autoCorrect="off" wrap="off"
        onChange={e => edit(e.target.value)} onScroll={e => follow(e.currentTarget)}
        onKeyDown={e => { if (e.key !== 'Tab' || e.shiftKey) return; e.preventDefault(); const x = e.currentTarget; x.setRangeText(py ? '    ' : '  ', x.selectionStart, x.selectionEnd, 'end'); edit(x.value); }} />
      </div>
    </div>
    {(bad || error) && <p className="err" role="alert">{at ? <button className="goto" onClick={goTo}>{bad || error}</button> : bad || error}</p>}
    <RealChip t={t} board={board} set={set} />
    {board.type === 'esp32' && <WebPage key={board.id} t={t} html={board.props.html} py={py} set={set} save={save} />}
    <CodeAssist t={t} circuit={circuit} apply={apply} board={board.label} problem={bad || error} />
    {!noSim && <><label>{t.serial}</label>
    <pre className="serial" ref={out}>{serial ?? t.serial_off}</pre></>}
    <div className="row">
      <button onClick={() => save(file, code, 'text/plain')}>⬇ {py ? 'main.py' : noSim ? 'main.c' : '.ino'}</button>
      {onWokwi && <button onClick={wokwi}>⬇ {t.code_wokwi}</button>}
    </div>
    {note.map(w => <p key={w} className="warn">⚠ {tr(w)}</p>)}
    <p className="hint">{noSim ? t.code_note_pic : real ? t.code_note_real : py ? t.code_note_py : t.code_note}</p>
    {board.type === 'stm32' && <p className="hint">{t.stm_note}</p>}
  </div>;
}
