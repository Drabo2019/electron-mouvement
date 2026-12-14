// Fenêtres détachées : un onglet de travail (plaque, schéma, carte, boîtier) s'ouvre dans sa propre fenêtre, en pleine page.
// Les fenêtres partagent le montage par le stockage local : une modification dans l'une apparaît dans l'autre.
export type PopView = 'breadboard' | 'schematic' | 'pcb' | 'enclosure';
export const POP_VIEWS: PopView[] = ['breadboard', 'schematic', 'pcb', 'enclosure'];
export const popParam = (): PopView | null => { try { const v = new URLSearchParams(location.search).get('pop'); return POP_VIEWS.includes(v as PopView) ? (v as PopView) : null; } catch { return null; } };
export function detach(view: PopView): boolean {
  const u = new URL(location.href); u.search = `?pop=${view}`; u.hash = '';
  const w = window.open(u.toString(), `em-pop-${view}`, 'popup=yes,width=1500,height=950,left=60,top=40,resizable=yes,scrollbars=yes');
  if (w) { try { w.focus(); } catch { /* */ } }
  return !!w;
}
export const canFullscreen = () => !!document.documentElement.requestFullscreen;
export function toggleFullscreen() {
  try { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen(); } catch { /* */ }
}
