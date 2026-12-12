// Onglet code d'un ESP32 : la page web qu'il servirait, son aperçu et le programme à mettre sur la carte.
import { useState } from 'react';
import { DEFAULT_PAGE, arduinoServer, previewDoc, pythonServer } from '../core/webpage';
import type { Dict } from '../i18n';

export default function WebPage({ t, html = DEFAULT_PAGE, py, set, save }: { t: Dict; html?: string; py: boolean; set: (props: Record<string, string>) => void; save: (name: string, data: string, type: string) => void }) {
  const [open, setOpen] = useState(false);
  return <details className="assist web" onToggle={e => setOpen(e.currentTarget.open)}>
    <summary>{t.web}</summary>
    {open && <>
      <textarea aria-label={t.web} value={html} spellCheck={false} autoCapitalize="off" onChange={e => set({ html: e.target.value })} />
      <iframe title={t.web_preview} sandbox="" srcDoc={previewDoc(html)} />
      <div className="row">
        <button onClick={() => py ? save('main.py', pythonServer(html), 'text/plain') : save('page-web.ino', arduinoServer(html), 'text/plain')}>⬇ {py ? t.web_py : t.web_ino}</button>
      </div>
      <p className="hint">{t.web_note}</p>
    </>}
  </details>;
}
