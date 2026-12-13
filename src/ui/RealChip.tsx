// Passage au réel, sous l'éditeur : fichier compilé ou vrai MicroPython dans la puce émulée, puis envoi sur la carte.
import { useEffect, useState } from 'react';
import type { Part } from '../core/circuit';
import { parseHex, parseUf2, toBase64 } from '../core/firmware';
import { codeOf, isPython } from '../core/mcu';
import { flashUno, openWire, sendMain } from '../hw/flash';
import type { Dict } from '../i18n';
import { tr } from '../core/errLang';

const MAX_FILE = 1.5e6; // au-delà, le projet ne tiendrait plus dans le stockage du navigateur

export default function RealChip({ t, board, set }: { t: Dict; board: Part; set: (props: Record<string, string>) => void }) {
  const [asking, setAsking] = useState(false); const [status, setStatus] = useState(''); const [failed, setFailed] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { setAsking(false); setStatus(''); setFailed(''); }, [board.id, board.props.lang]);
  const py = isPython(board), uno = board.type === 'uno', pico = board.type === 'pico';
  const binary = !py && (uno || pico); const fw = binary ? board.props.fw : undefined;
  const sendable = py || (uno && !!fw);
  const load = async (f: File | undefined) => {
    if (!f) return;
    try {
      setFailed(''); setStatus('');
      if (f.size > MAX_FILE) throw new Error(t.fw_big);
      let data: string;
      if (uno) { data = await f.text(); parseHex(data, 0x8000); }
      else { const bytes = new Uint8Array(await f.arrayBuffer()); parseUf2(bytes); data = toBase64(bytes); }
      set({ fw: data, fwName: f.name, fwId: String(Date.now()) });
    } catch (e) { setFailed(tr((e as Error).message)); }
  };
  const send = async () => {
    setAsking(false); setFailed(''); setBusy(true); setStatus(t.send_busy);
    let wire: Awaited<ReturnType<typeof openWire>> | undefined;
    try {
      wire = await openWire(115200);
      if (py) await sendMain(wire, codeOf(board)); else await flashUno(wire, fw!, p => setStatus(`${t.send_busy} ${p} %`));
      setStatus(t.send_done);
    } catch (e) {
      setStatus(''); setFailed((e as Error).name === 'NotFoundError' ? t.send_noport : tr((e as Error).message)); // NotFoundError : aucun port choisi
    } finally { await wire?.close(); setBusy(false); }
  };
  return <>
    {py && pico && <label className="check"><input type="checkbox" checked={board.props.real === '1'} onChange={e => set({ real: e.target.checked ? '1' : '' })} /> {t.real_py}</label>}
    {binary && <div className="row">
      <label className="file"><input type="file" accept={uno ? '.hex' : '.uf2'} hidden onChange={e => { void load(e.target.files?.[0]); e.target.value = ''; }} /><span role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.parentElement!.click(); } }}>⬆ {uno ? t.fw_hex : t.fw_uf2}</span></label>
      {fw && <button onClick={() => set({ fw: '', fwName: '', fwId: '' })}>✕ {t.fw_remove}</button>}
    </div>}
    {fw && <p className="warn" role="status">▶ {t.fw_active} <strong>{board.props.fwName}</strong></p>}
    {binary && !fw && <p className="hint">{uno ? t.fw_help_uno : t.fw_help_pico}</p>}
    {sendable && ('serial' in navigator
      ? asking
        ? <div className="row"><p>{py ? t.send_ask_py : t.send_ask_hex}</p><button onClick={send}>{t.send_go}</button><button onClick={() => setAsking(false)}>{t.send_cancel}</button></div>
        : <div className="row"><button disabled={busy} onClick={() => setAsking(true)}>⚡ {t.send_board}</button></div>
      : <p className="hint">{t.send_unsupported}</p>)}
    {status && <p className="hint" role="status">{status}</p>}
    {failed && <p className="err" role="alert">{failed}</p>}
  </>;
}
