// Connexion « en un clic » à OpenRouter (OAuth PKCE) : la personne se connecte chez OpenRouter, l'atelier reçoit sa propre clé, sans copier-coller.
import { loadSettings, saveSettings } from './assistant';

const VK = 'electronmouvement.pkce';
const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export async function connectOpenRouter() {
  const verifier = b64(crypto.getRandomValues(new Uint8Array(32)));
  sessionStorage.setItem(VK, verifier);
  const challenge = b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
  const back = location.origin + location.pathname;
  location.assign(`https://openrouter.ai/auth?callback_url=${encodeURIComponent(back)}&code_challenge=${challenge}&code_challenge_method=S256`);
}

// Au retour : échange le code contre la clé. Sans demande lancée dans cet onglet, le code est ignoré.
export async function finishOpenRouter(code: string): Promise<boolean> {
  const verifier = sessionStorage.getItem(VK); if (!verifier) return false;
  sessionStorage.removeItem(VK);
  const r = await fetch('https://openrouter.ai/api/v1/auth/keys', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code, code_verifier: verifier, code_challenge_method: 'S256' }) });
  if (!r.ok) throw new Error('IA ' + r.status);
  const { key } = await r.json() as { key: string };
  const s = loadSettings();
  saveSettings({ provider: 'openrouter', by: { ...s.by, openrouter: { ...s.by.openrouter, key, ok: true } } });
  return true;
}
