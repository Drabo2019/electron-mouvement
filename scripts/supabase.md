# Activer l'inscription (à faire une seule fois)

Tant que les étapes 1 à 3 ne sont pas faites, le site fonctionne comme avant : aucun bouton de connexion n'apparaît.

## 1. Le projet Supabase
1. Créer un compte et un projet sur https://supabase.com (offre gratuite ; un projet gratuit inactif est mis en pause).
2. **SQL Editor** : coller tout `supabase.sql`, puis **Run**.
3. **Authentication ▸ URL Configuration** : mettre l'adresse du site publié dans **Site URL**, et ajouter dans **Redirect URLs** cette adresse suivie de `**`, ainsi que `http://localhost:5173/**` pour les essais.
4. **Authentication ▸ Sign In / Providers** : désactiver **Email** (le site ne propose pas de mot de passe).

## 2. Les comptes proposés (un ou plusieurs)
Dans **Authentication ▸ Sign In / Providers**, Supabase affiche l'adresse de retour (`https://<projet>.supabase.co/auth/v1/callback`) à recopier chez chaque fournisseur. Coller ensuite dans Supabase l'identifiant et le secret obtenus. Le site n'affiche que les fournisseurs activés.

| Bouton | Où créer l'application | Coût |
|---|---|---|
| Google | https://console.cloud.google.com/auth/clients | gratuit |
| GitHub | https://github.com/settings/developers | gratuit |
| Microsoft (« Azure ») | https://entra.microsoft.com ▸ App registrations | gratuit |
| Apple | https://developer.apple.com/account | compte développeur payant ; le secret expire tous les 6 mois |

Les secrets des fournisseurs restent dans Supabase : ne jamais les mettre dans le code.

## 3. Brancher le site
Dans Supabase ▸ **Project Settings ▸ API Keys**, copier l'adresse du projet et la clé **publishable** (ou **anon**), puis les écrire dans `app/.env` (ces deux valeurs sont publiques, le fichier peut être commité) :

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_KEY=sb_publishable_xxxx
```

## À faire avant d'ouvrir au public
La page « Confidentialité » existe : `public/privacy.html` (adresse du site suivie de `privacy.html`, à donner à Google pour l'écran de consentement). La relire et mettre sa date à jour ; la modifier si un nouveau service reçoit des données.
