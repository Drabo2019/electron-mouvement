var e=`---
tags: [ia, communaute]
---
# IA d'aide et publication communautaire

Code : \`app/src/ai/assistant.ts\`, \`app/src/community/pack.ts\`, panneaux \`app/src/ui/\`.

## Assistant IA (plugin optionnel, ~2 Ko gz)
- **3 modes** : hors-ligne (vérifications locales, aucune donnée envoyée), Anthropic (clé de l'utilisateur), endpoint compatible personnalisé (proxy de l'école, serveur local).
- **Agent à outils** (vocabulaire du futur MCP) : \`add_part\`, \`connect\`, \`review\`. Boucle plafonnée à 8 tours, 200 pièces max.
- **Hors-ligne utile** : \`review()\` détecte LED sans résistance, pièces non reliées, absence d'alimentation ; \`ledResistor()\` calcule R.
- **Sécurité** : clé gardée dans \`localStorage\` de l'appareil, jamais dans un projet ni un pack ; avertissement « l'IA peut se tromper » ; prompt système refuse d'aider à monter du secteur 230 V sans supervision.
- Le circuit envoyé au modèle est un résumé (pièces, valeurs, fils), pas le fichier complet.
- À prévoir : proxy mutualisé pour les écoles (quota, pas de clé côté élève) ; modèle local léger (WebLLM) en plugin optionnel gros.

## Publication communautaire
- Un projet = un fichier \`.emproject.json\` : métadonnées (titre, auteur, licence, langue, niveau, mots-clés, **aiAssisted**), explication, circuit, **SHA-256** d'intégrité.
- Licences proposées : CC-BY-SA-4.0 (défaut), CC-BY-4.0, CC0, MIT.
- Confirmation explicite avant création (le pack contient nom + circuit).
- **Import sûr** : rien n'est exécuté ; avertissements si contenu modifié, programme embarqué (Arduino/ESP32) ou créé avec IA.
- Partage : USB, Bluetooth, messagerie. Plus tard : index communautaire statique (dépôt Git) et QR.
- Modération à prévoir pour un index public : revue humaine, signalement, pas de pack avec programme sans relecture.

Voir [[04-Architecture]], [[07-Afrique-Lite]].
`;export{e as default};