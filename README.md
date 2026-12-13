# Tempo, le planning intelligent

Site statique rapide (aucune dépendance, environ 50 Ko de code une fois compressé) + API optionnelle sur Cloudflare (Pages Functions + base D1).

- `public/` : le site (c'est ce dossier que Cloudflare publie)
- `functions/api/[[path]].js` : l'API (comptes, synchro, partage, invitations, e-mails)
- `schema.sql` : les tables de la base D1
- `wrangler.jsonc` + `src/worker.js` : configuration pour un déploiement en **Worker** Cloudflare (commande `npx wrangler deploy`)
- `wrangler.example.toml`, `.dev.vars.example` : modèles pour un déploiement en **Pages** et pour les tests en local (aucun secret dedans)

## Ce qui marche tout de suite, sans serveur

Si tu publies seulement le dossier `public/`, Tempo fonctionne déjà entièrement sur l'appareil : planning jour, semaine, mois, année, vacances scolaires et jours fériés, tâches récurrentes, minuteur, durées apprises, statistiques, objectifs et habitudes, rappels (notifications du navigateur), mode hors ligne, installation comme une app.
Sans serveur, les données restent dans le navigateur, le partage se fait par fichier agenda (.ics) et l'envoi d'une tâche ouvre un e-mail prérempli.

Avec le serveur branché (étapes 3 à 5), on gagne : compte par e-mail (code à 6 chiffres) ou Google, synchro entre appareils, liens de partage en direct (tout, certaines catégories ou seulement les créneaux pris), envoi d'une tâche avec réponse accepter / refuser, boîte de réception.

## 1. Mettre le code sur GitHub (recommandé)

GitHub n'est pas obligatoire, mais c'est le plus pratique : chaque modification envoyée sur GitHub met le site à jour automatiquement, tu gardes l'historique (retour arrière en un clic) et chaque branche a son adresse de test.

1. Crée un dépôt **privé** sur github.com (par exemple `tempo`).
2. Envoie-y le contenu de ce dossier (glisser-déposer dans « Add file > Upload files » suffit).
   Le fichier `.gitignore` empêche d'envoyer les secrets (`.dev.vars`).

## 2. Publier sur Cloudflare

Cloudflare propose deux types de projet. Les deux marchent avec ce dossier.

### Option A : Worker (c'est ce que Cloudflare crée par défaut depuis « Workers & Pages > Créer »)

1. **Workers & Pages > Créer > Importer un dépôt Git**, choisis le dépôt.
2. Nom du projet : **`tempo`** (il doit être identique à `"name"` dans `wrangler.jsonc` ; si tu choisis un autre nom, change-le aussi dans ce fichier).
3. Commande de build : **vide**. Commande de déploiement : **`npx wrangler deploy`** (valeur par défaut).
4. Déploie. Le site est en ligne sur `https://tempo.<ton-compte>.workers.dev`.

### Option B : Pages

1. **Workers & Pages > Créer > onglet Pages > Connecter à Git**, choisis le dépôt.
2. Framework : **Aucun**, commande de build : **vide**, dossier de sortie : **`public`**.
3. Le site est en ligne sur `https://<nom>.pages.dev`.

## 3. Créer la base D1

1. **Workers & Pages > D1 > Créer** une base nommée `tempo`.
2. Onglet **Console** de la base : colle le contenu de `schema.sql` et exécute.
3. Relie la base au site, nom de variable **`DB`** :
   - **Worker (option A)** : ouvre `wrangler.jsonc` sur GitHub (icône crayon), décommente le bloc `d1_databases` en suivant le commentaire et colle l'identifiant de la base (visible sur la page de la base D1). Enregistre : Cloudflare redéploie tout seul. *(Une liaison ajoutée seulement dans le tableau de bord serait effacée au déploiement suivant.)*
   - **Pages (option B)** : projet > **Réglages > Liaisons** > **Ajouter > Base D1** : variable `DB`, base `tempo`.

## 4. Les e-mails (code de connexion, partages, invitations)

1. Crée un compte sur resend.com (gratuit jusqu'à 3 000 e-mails par mois), ajoute et vérifie ton domaine.
2. Crée une clé API.
3. Projet > **Réglages > Variables et secrets** (Production) :
   - `APP_URL` = l'adresse du site, par exemple `https://tempo.ton-compte.workers.dev` (ou ton domaine, sans `/` final)
   - `MAIL_FROM` = `Tempo <bonjour@ton-domaine.fr>`
   - `RESEND_API_KEY` = la clé, en type **Secret**

Si les e-mails ne sont pas configurés, les partages et invitations marchent quand même : Tempo copie le lien pour que tu le colles dans un message.

## 5. Connexion avec Google (facultatif)

1. console.cloud.google.com > **API et services > Identifiants > Créer un ID client OAuth** (application Web).
2. URI de redirection autorisée : `https://ton-adresse/api/auth/google/callback`
3. Ajoute dans Cloudflare : `GOOGLE_CLIENT_ID` (texte) et `GOOGLE_CLIENT_SECRET` (**Secret**).
Le bouton « Continuer avec Google » n'apparaît que lorsque ces variables existent.

Redéploie après avoir ajouté liaisons et variables (**Déploiements > ⋯ > Relancer**).

## Sécurité, déjà en place

- En-têtes stricts (`public/_headers`) : CSP sans script externe ni script en ligne, HSTS, anti-iframe, pas de sniffing, Permissions-Policy, isolation de l'origine.
- Aucun secret dans le code : tout passe par les variables Cloudflare.
- Sessions dans un cookie `__Host-` HttpOnly, Secure, SameSite=Lax ; jetons (sessions, liens de connexion, partages, invitations) stockés **hachés** en base.
- Protection CSRF (en-tête dédié + contrôle de l'origine), limites de débit et 5 essais maximum sur les codes de connexion, partages et invitations, taille des requêtes limitée.
- Le filtrage d'un partage (catégories, créneaux pris) est fait **côté serveur** : la personne ne reçoit jamais ce qu'elle n'a pas le droit de voir.
- Tout texte saisi est échappé à l'affichage ; les fichiers importés sont vérifiés et limités à 5 Mo.

Conseillé dans Cloudflare : **Sécurité > WAF > Règles de limitation de débit** sur `/api/auth/*` (par exemple 20 requêtes par minute et par IP), et activer « Always Use HTTPS ».

## Rapidité

Un seul fichier JS et un seul CSS, polices Inter et Space Grotesk hébergées sur le site (licence SIL OFL), graphiques en SVG sans bibliothèque, cache hors ligne par service worker, polices en cache 1 an.
**À chaque mise en ligne d'une nouvelle version**, change la valeur `CACHE` en haut de `public/sw.js` (par exemple la date) pour que les visiteurs reçoivent la mise à jour.

## Tester sur ton ordinateur

```
npm install
cp .dev.vars.example .dev.vars           # puis tes clés de test
npm run db:local
npm run dev                              # http://localhost:8787
```

(Pour tester l'option Pages en local : `cp wrangler.example.toml wrangler.toml` puis `npx wrangler pages dev public`. Ce `wrangler.toml` n'est pas envoyé sur GitHub.)
