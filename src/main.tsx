import { createRoot } from 'react-dom/client';
import './styles.css';
import App from './App';
createRoot(document.getElementById('root')!).render(<App />);
// Mise à jour hors ligne : quand une nouvelle version prend la main, recharger, mais jamais après une action de l'utilisateur (travail non enregistré).
if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
  let used = false; for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { used = true; }, { once: true, capture: true });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!used) location.reload(); }, { once: true });
}
