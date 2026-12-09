// Onglet code : le programme de la carte, ses erreurs, le moniteur série et les fichiers à télécharger.
import { useEffect, useMemo, useRef, useState } from 'react';
import { BOARDS } from '../core/boards';
import type { Circuit } from '../core/circuit';
import { boardParts, codeOf, compileFor, isPython } from '../core/mcu';
import type { Dict } from '../i18n';

const save = (name: string, data: BlobPart, type: string) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; a.click(); URL.revokeObjectURL(a.href); };

export default function CodePanel({ t, circuit, setCircuit, serial, error, selected }: { t: Dict; circuit: Circuit; setCircuit: (c: Circuit) => void; serial?: string; error?: string; selected?: number }) {
  const boards = boardParts(circuit);
  const [id, setId] = useState(boards[0]?.id); const [note, setNote] = useState<string[]>([]);
  useEffect(() => { if (boards.some(p => p.id === selected)) setId(selected!); }, [selected]);
  const board = boards.find(p => p.id === id) ?? boards[0];
  const code = board ? codeOf(board) : ''; const py = !!board && isPython(board);
  const bad = useMemo(() => { if (!board) return ''; try { compileFor(board); return ''; } catch (e) { return (e as Error).message; } }, [board?.type, py, code]);
  const gutter = useRef<HTMLPreElement>(null); const out = useRef<HTMLPreElement>(null);
  useEffect(() => { if (out.current) out.current.scrollTop = out.current.scrollHeight; }, [serial]);
  if (!board) return null;
  const set = (props: Record<string, string>) => setCircuit({ ...circuit, parts: circuit.parts.map(p => p.id === board.id ? { ...p, props: { ...p.props, ...props } } : p) });
  const edit = (text: string) => set(py ? { py: text } : { code: text });
  const file = py ? 'main.py' : 'sketch.ino';
  const name = (circuit.title || 'sketch').replace(/[^\p{L}\p{N}_-]+/gu, '_');
  const wokwi = async () => {
    const [{ exportWokwi }, { zip }] = await Promise.all([import('../core/wokwi'), import('../export/gerber')]);
    const r = exportWokwi(circuit); setNote(r.warnings); save(`${name}-wokwi.zip`, zip(r.files) as BlobPart, 'application/zip');
  };
  return <div className="code">
    {boards.length > 1 ? <select aria-label={t.code} value={board.id} onChange={e => setId(+e.target.value)}>{boards.map(p => <option key={p.id} value={p.id}>{p.label} · {BOARDS[p.type].name}</option>)}</select>
      : <strong>{board.label} · {BOARDS[board.type].name}</strong>}
    {BOARDS[board.type].py && <select aria-label={t.code_lang} value={py ? 'py' : 'cpp'} onChange={e => set({ lang: e.target.value })}><option value="cpp">C++ (Arduino)</option><option value="py">MicroPython</option></select>}
    <div className="editor">
      <pre ref={gutter} aria-hidden="true">{code.split('\n').map((_, i) => i + 1).join('\n')}</pre>
      <textarea aria-label={t.code} value={code} spellCheck={false} autoCapitalize="off" autoComplete="off" autoCorrect="off" wrap="off"
        onChange={e => edit(e.target.value)} onScroll={e => { gutter.current!.scrollTop = e.currentTarget.scrollTop; }}
        onKeyDown={e => { if (e.key !== 'Tab' || e.shiftKey) return; e.preventDefault(); const x = e.currentTarget; x.setRangeText(py ? '    ' : '  ', x.selectionStart, x.selectionEnd, 'end'); edit(x.value); }} />
    </div>
    {(bad || error) && <p className="err" role="alert">{bad || error}</p>}
    <label>{t.serial}</label>
    <pre className="serial" ref={out}>{serial ?? t.serial_off}</pre>
    <div className="row">
      <button onClick={() => save(file, code, 'text/plain')}>⬇ {py ? 'main.py' : '.ino'}</button>
      <button onClick={wokwi}>⬇ {t.code_wokwi}</button>
    </div>
    {note.map(w => <p key={w} className="warn">⚠ {w}</p>)}
    <p className="hint">{py ? t.code_note_py : t.code_note}</p>
  </div>;
}
