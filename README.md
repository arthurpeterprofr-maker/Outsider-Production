# Outsiders Production — site et admin

Site vitrine d'Outsiders Production (société de production, Casablanca) : accueil, Cinéma, Publicités, Artistes,
AI Studio, Voice Room, Contact, en français et en anglais, avec un espace admin pour la cliente.

- En ligne : https://www.outsiders-production.ma (admin : `/admin`)
- Mise en ligne et mises à jour : voir [DEPLOY_GCP.md](DEPLOY_GCP.md) — en bref, dans Cloud Shell :
  `cd ~/outsiders && git pull && bash deploy_gcp.sh`
- Guides de l'admin pour la cliente : `frontend/public/guide-admin-outsiders.pdf` (FR) et `admin-guide-outsiders-en.pdf` (EN)

## Qui fait quoi

- **La cliente** modifie tout le contenu (textes FR/EN, films, publicités, artistes, vidéos, coordonnées, numéro WhatsApp)
  depuis l'admin. Ce contenu vit dans la base MongoDB, pas dans le code.
- **Le code** ne change que pour une nouvelle fonction ou une correction, puis on relance `deploy_gcp.sh`.

## Organisation du code

| Dossier / fichier | Rôle |
|---|---|
| `frontend/` | Site React (Tailwind). Servi par nginx, qui relaie `/api` vers l'API |
| `frontend/src/lib/content.js` | Contenu par défaut, utilisé tant que l'admin n'a rien enregistré, et liste des champs de l'admin |
| `frontend/src/lib/i18n.js` | Chargement du contenu et mises à niveau des anciennes données enregistrées |
| `frontend/src/components/admin/` | Admin organisé par page du site, FR et EN côte à côte |
| `frontend/src/lib/theme.js` | Version sombre (V1) ou claire (V2 : adresse contenant `v2`, ou `?v2`) |
| `frontend/public/index.html` | Titre, description et aperçu de partage (Open Graph) |
| `frontend/public/og-image.jpg` | Image de l'aperçu de partage (1200 × 630) |
| `frontend/public/robots.txt`, `sitemap.xml` | Référencement ; à compléter si une page est ajoutée |
| `backend/server.py` | API FastAPI : contenu, messages, comptes, import d'images et de vidéos |
| `deploy_gcp.sh` | Déploiement complet sur Cloud Run |
| `docs/guide/` | Sources HTML des guides PDF de l'admin |
| `memory/PRD.md` | Historique des fonctions |

## Ajouter un champ modifiable dans l'admin

1. Ajouter la valeur par défaut dans `frontend/src/lib/content.js` (elle apparaît alors dans l'admin, même pour un contenu déjà enregistré).
2. Donner un libellé lisible dans `LABELS` (`components/admin/FieldEditor.jsx`) et `LABELS_EN` (`lib/adminLabels.js`).
3. L'utiliser dans le composant du site via `useLang()` (`t` pour les textes de la langue courante, `site` pour les données communes).

## Développement local

```bash
cd backend && pip install -r requirements.txt && uvicorn server:app --reload --port 8001   # MONGO_URL et DB_NAME dans backend/.env
cd frontend && yarn install && REACT_APP_BACKEND_URL=http://localhost:8001 yarn start
```

Les paquets `@emergentbase/*` de `frontend/package.json` ne servent qu'à l'éditeur Emergent ;
s'ils ne s'installent pas, on peut les retirer localement (sans les committer), le site se construit sans eux.

## Points d'attention

- Le domaine s'écrit **avec un tiret** : `outsiders-production.ma`.
- Pas de boîte mail sur le domaine pour l'instant : tout arrive sur `outsiderswho@gmail.com`.
  L'expéditeur des emails est `no-reply@outsiders-production.ma`, à valider dans Resend.
- Le bouton WhatsApp (page Contact et bouton rond en bas à droite) utilise le numéro de la page Contact de l'admin (+212 6 63 35 90 70 par défaut) ; il disparaît si le champ est vidé.
- Après un changement de `og-image.jpg`, WhatsApp et LinkedIn peuvent garder l'ancien aperçu en cache quelques jours.
