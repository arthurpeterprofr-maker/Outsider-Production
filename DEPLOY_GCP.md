# Mise en ligne sur Google Cloud — Outsiders Production

Le site tourne sur **Google Cloud Run**, dans le projet Google Cloud de la cliente.
Tout le déploiement est fait par un seul script, `deploy_gcp.sh`, lancé depuis **Cloud Shell**.

- Adresse du site : **https://www.outsiders-production.ma** (avec un tiret)
- Domaine acheté chez **Genious** ; seul le DNS pointe vers Google.
- Adresse de contact unique : `outsiderswho@gmail.com` (identifiant admin, réception des messages, email affiché sur le site).
  Il n'y a **pas encore de boîte mail** sur le domaine `outsiders-production.ma`.

## Architecture

```
Visiteur ──► outsiders-web     (Cloud Run : site + relais /api) ──► outsiders-api (Cloud Run : FastAPI)
Visiteur ──► outsiders-web-v2  (même site, version claire)       ──┘    ├──► MongoDB Atlas (contenu, messages, comptes)
                                                                         ├──► Cloud Storage (vidéos importées)
                                                                         └──► Resend (emails)
```

Le site et l'API sont servis depuis la même adresse (le conteneur web relaie `/api` vers l'API),
ce qui permet à la connexion admin de fonctionner partout, Safari compris.

## Mettre à jour le site (cas courant)

Dans Cloud Shell (https://shell.cloud.google.com) :

```bash
cd ~/outsiders && git pull && bash deploy_gcp.sh
```

Le script redéploie l'API, puis le site, puis la version claire `outsiders-web-v2` si elle existe.
Les secrets et réglages déjà en place sont conservés. Comptez 5 à 10 minutes.

## Première installation

### 1. Ce qu'il faut avant

| Élément | Où |
|---|---|
| Projet Google Cloud avec facturation activée | https://console.cloud.google.com |
| Base MongoDB Atlas (offre M0 gratuite) | https://www.mongodb.com/cloud/atlas/register |
| Compte Resend (emails) | https://resend.com |
| Accès DNS du domaine `outsiders-production.ma` | espace client Genious |

**MongoDB Atlas** : créer un cluster M0 en Europe, un utilisateur (Database Access), autoriser `0.0.0.0/0`
(Network Access, Cloud Run n'a pas d'IP fixe), puis copier l'adresse `mongodb+srv://…` (Connect → Drivers).

**Resend** : Domains → Add Domain → `outsiders-production.ma`, ajouter chez Genious les enregistrements DNS
indiqués (SPF, DKIM) jusqu'au statut *Verified*, puis créer une clé API (*Sending access*).
Tant que le domaine n'est pas vérifié, les emails (notification de message, mot de passe oublié) ne partent pas ;
les messages restent visibles dans l'admin.

### 2. Lancer le script

```bash
git clone https://github.com/arthurpeterprofr-maker/Outsider-Production.git ~/outsiders
cd ~/outsiders && bash deploy_gcp.sh
```

Les réglages sont en haut du script (`SITE_URL`, `ADMIN_EMAIL`, `CONTACT_EMAIL`, `EMAIL_FROM`).
Au premier lancement, il demande l'ID du projet puis les secrets, qui sont rangés dans Secret Manager
et ne sont plus redemandés ensuite :

| Secret | Contenu |
|---|---|
| `MONGO_URL` | adresse MongoDB Atlas |
| `JWT_SECRET` | généré automatiquement |
| `ADMIN_PASSWORD` | mot de passe admin initial (à changer ensuite depuis l'admin) |
| `RESEND_API_KEY` | clé Resend `re_…` |

Il crée aussi le bucket privé `<ID projet>-outsiders-videos` pour les vidéos importées depuis l'admin.

### 3. Brancher le domaine

```bash
gcloud beta run domain-mappings create --service outsiders-web --domain www.outsiders-production.ma
gcloud beta run domain-mappings describe --domain www.outsiders-production.ma
```

Ajouter chez Genious l'enregistrement indiqué (en général `CNAME www → ghs.googlehosted.com.`).
Le certificat HTTPS arrive en 15 minutes à quelques heures. Google peut demander de valider le domaine (Search Console).
Prévoir aussi une redirection de `outsiders-production.ma` vers `www.` chez Genious.

### 4. Version claire (V2), optionnelle

La version claire est le même site, servi par un second service dont l'adresse contient `v2`.
Pour la créer la première fois, après un premier `deploy_gcp.sh` :

```bash
API_URL=$(gcloud run services describe outsiders-api --format='value(status.url)')
WEB_IMAGE=$(gcloud run services describe outsiders-web --format='value(spec.template.spec.containers[0].image)')
gcloud run deploy outsiders-web-v2 --image "$WEB_IMAGE" --allow-unauthenticated --memory 256Mi --set-env-vars "BACKEND_URL=${API_URL}"
```

Ensuite, `deploy_gcp.sh` la met à jour automatiquement. Sur n'importe quelle adresse, `?v2` affiche la version claire
et `?v1` la version sombre.

## Vérifications après une mise en ligne

1. Ouvrir le site, changer de langue (FR/EN), parcourir les pages.
2. `/admin` : se connecter avec `outsiderswho@gmail.com`.
3. Envoyer un message depuis le formulaire de contact : il doit apparaître dans **Messages**.
4. Coller le lien du site dans WhatsApp : l'aperçu (image `og-image.jpg`, titre, description) doit s'afficher.
   WhatsApp et LinkedIn gardent l'ancien aperçu en cache quelque temps ; LinkedIn se rafraîchit avec
   https://www.linkedin.com/post-inspector/.

## Commandes utiles

- Journaux de l'API : `gcloud run services logs read outsiders-api --limit 50`
- Changer un secret : `printf '%s' 'nouvelle_valeur' | gcloud secrets versions add RESEND_API_KEY --data-file=-`, puis relancer `deploy_gcp.sh`.
- Éviter le démarrage à froid (2 à 3 s au premier chargement) : `gcloud run services update outsiders-web --min-instances 1` (payant).

## Dépannage

| Problème | Cause probable | Solution |
|---|---|---|
| Erreur 502 sur `/api` | `BACKEND_URL` incorrect | Relancer `deploy_gcp.sh` |
| Connexion admin qui « ne tient pas » | Site ouvert via l'adresse de l'API | Utiliser l'adresse `outsiders-web` ou le domaine |
| Aucun email reçu | Domaine non vérifié dans Resend | Vérifier le statut sur Resend, lire les journaux de l'API |
| L'API ne démarre pas | Secret manquant ou adresse MongoDB fausse | Lire les journaux de l'API |
| Image refusée à l'import | Fichier de plus de 6 Mo | Compresser l'image (JPEG) |
