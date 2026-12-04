# ergointeractif-etat

Page d'état du service Ergo Interactif, publiée par GitHub Pages (adresse prévue : `etat.ergointeractif.fr`).

- **Vérification en direct** (04/12/2026) : à chaque ouverture de la page (et avec « Vérifier à nouveau »), le navigateur du visiteur contacte le site, `app.ergointeractif.fr/api/sante?profond=1` et `signaling.ergointeractif.fr/sante?profond=1`. Trois petites requêtes par visite, aucun Worker en plus. Les deux adresses de santé autorisent la lecture depuis `etat.ergointeractif.fr` (en-tête CORS posé par les Workers du dépôt `ergointeractif`). La surveillance continue avec alerte par e-mail est faite par un robot de surveillance externe (UptimeRobot), pas par cette page.
- **Ancienne vérification programmée** : retirée le 04/12/2026 (GitHub ne la lançait qu'une fois par jour). `verifier.mjs` reste lançable à la main (onglet Actions) ; `donnees.json` n'est plus lu par la page.
- **Incidents** : à écrire à la main dans `incidents.json`, par exemple `[{"date": "2026-12-03", "service": "Vidéo", "texte": "coupures pendant 12 minutes, réglé à 18 h 40."}]`. Ils restent affichés 30 jours.

Aucun prestataire en plus, aucune donnée personnelle : seulement « répond / ne répond pas ». Le code du service est dans le dépôt privé `ergointeractif`.
