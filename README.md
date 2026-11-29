# ergointeractif-etat

Page d'état du service Ergo Interactif, publiée par GitHub Pages (adresse prévue : `etat.ergointeractif.fr`).

- **Vérification** : `.github/workflows/verification.yml` lance `verifier.mjs` toutes les 30 minutes, de 8 h à 20 h (heure de Paris). Il regarde seulement si le site, la connexion et la salle d'attente répondent, et l'écrit dans `donnees.json` (90 jours). Un service qui ne répond pas fait échouer la vérification : GitHub envoie un e-mail.
- **Incidents** : à écrire à la main dans `incidents.json`, par exemple `[{"date": "2026-12-03", "service": "Vidéo", "texte": "coupures pendant 12 minutes, réglé à 18 h 40."}]`. Ils restent affichés 30 jours.
- **Vérifier tout de suite** : onglet Actions → Vérification → Run workflow.

Aucun prestataire en plus, aucune donnée personnelle : seulement « répond / ne répond pas ». Le code du service est dans le dépôt privé `ergointeractif`.
