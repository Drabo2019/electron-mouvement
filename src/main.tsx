import { createRoot } from 'react-dom/client';
import './styles.css';
import App from './App';
createRoot(document.getElementById('root')!).render(<App />);
try { sessionStorage.removeItem('electronmouvement.reload'); } catch { /* */ } // démarré : la reprise d'index.html est réarmée
// Mise à jour hors ligne : quand une nouvelle version prend la main, recharger, mais jamais après une action de l'utilisateur (travail non enregistré).
if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
  let used = false; for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { used = true; }, { once: true, capture: true });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!used) location.reload(); else banner(); }, { once: true });
  // chercher une nouvelle version au retour sur l'onglet, pas seulement à l'ouverture
  document.addEventListener('visibilitychange', () => { if (!document.hidden) navigator.serviceWorker.getRegistration().then(r => r?.update()).catch(() => { /* hors ligne */ }); });
}
const TXT: Record<string, [string, string]> = { fr: ['Nouvelle version disponible', 'Recharger'], en: ['New version available', 'Reload'], de: ['Neue Version verfügbar', 'Neu laden'], pt: ['Nova versão disponível', 'Recarregar'], ar: ['إصدار جديد متاح', 'إعادة التحميل'], sw: ['Toleo jipya linapatikana', 'Pakia upya'], es: ['Nueva versión disponible', 'Recargar'] };
function banner() {
  let l = 'fr'; try { l = localStorage.getItem('electronmouvement.lang') || navigator.language.slice(0, 2); } catch { /* */ }
  const [msg, btn] = TXT[l] ?? TXT.fr, d = document.createElement('div');
  d.className = 'card'; d.setAttribute('role', 'status'); d.style.cssText = 'position:fixed;inset-inline:8px;bottom:8px;z-index:9;display:flex;gap:10px;align-items:center;justify-content:space-between;margin:0';
  const s = document.createElement('span'); s.textContent = msg;
  const b = document.createElement('button'); b.className = 'p'; b.textContent = btn; b.onclick = () => location.reload();
  d.append(s, b); document.body.append(d);
}
