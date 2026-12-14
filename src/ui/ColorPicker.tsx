// Sélecteur de couleur partagé : nuancier étendu, roue du navigateur, curseurs R/V/B et code hexadécimal.
import type { XT } from './xt';

export const SWATCHES = [
  '#ffffff', '#e9edf2', '#c9ced6', '#9aa3b2', '#5b6472', '#2b2f38', '#111418', '#000000',
  '#e5484d', '#ff6b6b', '#ff8a4c', '#f5a524', '#ffd54a', '#c7d94c', '#22c55e', '#0f9d58',
  '#14b8a6', '#06b6d4', '#3b82f6', '#1d4ed8', '#6366f1', '#a855f7', '#ec4899', '#f472b6',
  '#7c3f00', '#a06a3b', '#d9b77e', '#f3e3c3', '#0b3d2e', '#0b2a5b', '#5a1230', '#3a3f48',
];
export const toHex = (r: number, g: number, b: number) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export function toRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim()); if (!m) return [128, 128, 128];
  const h = m[1].length === 3 ? [...m[1]].map(c => c + c).join('') : m[1]; return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
// Une couleur CSS nommée ou courte → #rrggbb (pour les champs de couleur natifs).
export const normHex = (c: string): string => { if (/^#[0-9a-f]{6}$/i.test(c)) return c.toLowerCase(); if (/^#[0-9a-f]{3}$/i.test(c)) return toHex(...toRgb(c)); try { const k = document.createElement('canvas').getContext('2d')!; k.fillStyle = '#000'; k.fillStyle = c; return /^#/.test(k.fillStyle) ? k.fillStyle : '#808080'; } catch { return '#808080'; } };

export default function ColorPicker({ value, onChange, x, swatches = SWATCHES }: { value: string; onChange: (hex: string) => void; x: XT; swatches?: string[] }) {
  const hex = normHex(value); const [r, g, b] = toRgb(hex);
  const ch = (i: 0 | 1 | 2, label: string, col: string) => <label className="rgbrow" key={label}><span style={{ color: col }}>{label}</span>
    <input type="range" min={0} max={255} value={[r, g, b][i]} aria-label={label} onChange={e => { const n = [r, g, b]; n[i] = +e.target.value; onChange(toHex(n[0], n[1], n[2])); }} />
    <input type="number" min={0} max={255} value={[r, g, b][i]} aria-label={label} onChange={e => { const n = [r, g, b]; n[i] = Math.max(0, Math.min(255, +e.target.value || 0)); onChange(toHex(n[0], n[1], n[2])); }} /></label>;
  return <div className="cpick">
    <div className="swatches" role="group" aria-label={x.col_swatches}>{swatches.map(c => <button key={c} type="button" title={c} aria-label={c} aria-pressed={hex === c} onClick={() => onChange(c)} style={{ background: c }} />)}</div>
    <div className="row" style={{ gap: 6, alignItems: 'center', marginTop: 6 }}>
      <input type="color" aria-label={x.col_wheel} value={hex} onChange={e => onChange(e.target.value)} style={{ width: 44, padding: 2, height: 34, flex: 'none' }} />
      <input aria-label="HEX" dir="ltr" value={hex} spellCheck={false} onChange={e => { const v = e.target.value.trim(); if (/^#?[0-9a-f]{6}$/i.test(v)) onChange(v.startsWith('#') ? v.toLowerCase() : '#' + v.toLowerCase()); }} style={{ flex: 1, fontFamily: 'ui-monospace,Consolas,monospace' }} />
    </div>
    <div className="rgb" dir="ltr">{ch(0, 'R', '#e5484d')}{ch(1, 'G', '#22c55e')}{ch(2, 'B', '#3b82f6')}</div>
  </div>;
}
