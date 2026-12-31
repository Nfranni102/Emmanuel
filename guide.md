# Guide : mettre mon portfolio en ligne

Ce guide explique, étape par étape, comment créer la base de données sur **Neon**, y copier le contenu de ton portfolio, puis mettre le site en ligne sur **Vercel**.

- **Coût :** 0 €. Neon, Vercel, GitHub et Google AI Studio ont tous une offre gratuite.
- **Durée :** environ 45 minutes la première fois.
- **À la fin :** ton site est accessible à une adresse du type `https://emmanuel-portfolio.vercel.app`, avec l'admin sur `/admin` et Epiphanie qui répond aux visiteurs.

---

## Vue d'ensemble

Il y a trois services, chacun avec un rôle précis :

| Service | Rôle | Analogie |
| --- | --- | --- |
| **Neon** | Garde les données : profil, projets, certificats, images, messages, mot de passe | L'armoire où sont rangés tes dossiers |
| **GitHub** | Garde le code du site | La photocopie du plan de ta maison |
| **Vercel** | Construit le site à partir du code de GitHub et le met en ligne | Le constructeur qui bâtit la maison et ouvre la porte aux visiteurs |

Le chemin complet :

```
Ton ordinateur ──(npm run neon:migrer)──▶ Neon (données)
Ton ordinateur ──(git push)────────────▶ GitHub (code) ──▶ Vercel (site en ligne)
                                                              │
                                                              └── lit les données sur Neon
```

---

## Partie 1 : Créer la base de données sur Neon

1. Va sur **https://neon.tech** et clique sur **Sign up**.
2. Inscris-toi avec ton compte **GitHub** ou **Google**. C'est le plus simple.
3. Neon te propose de créer un projet. Remplis :
   - **Project name :** `portfolio`
   - **Postgres version :** laisse la valeur proposée
   - **Region :** choisis **AWS Europe Central 1 (Frankfurt)**. C'est la région la plus proche de la Côte d'Ivoire, donc la plus rapide.
4. Clique sur **Create project**.
5. Sur le tableau de bord du projet, clique sur le bouton **Connect**. Une fenêtre affiche une adresse de connexion qui commence par `postgresql://`.
6. Récupère **deux adresses** :
   - **Adresse n°1, « Pooled » :** vérifie que l'option **Connection pooling** est **activée**. L'adresse contient alors le mot `-pooler`. Copie-la.
   - **Adresse n°2, « directe » :** **désactive** l'option **Connection pooling**. L'adresse ne contient plus `-pooler`. Copie-la aussi.

   L'interface de Neon change parfois de place ou de nom. Cherche « Connection string » et l'option « Pooled » ou « Connection pooling ».

7. Ouvre le fichier **`.env`** de ton projet (dans VS Code) et ajoute ces deux lignes à la fin, avec tes adresses :

   ```
   NEON_DATABASE_URL="postgresql://...-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require"
   NEON_DIRECT_URL="postgresql://....eu-central-1.aws.neon.tech/neondb?sslmode=require"
   ```

> **Important :** ces adresses contiennent ton mot de passe de base de données. Ne les partage jamais et ne les envoie à personne. Le fichier `.env` n'est jamais envoyé sur GitHub, il est exclu par `.gitignore`.

---

## Partie 2 : Copier tes données vers Neon

Une seule commande fait tout : elle exporte tes données locales, prépare le projet pour PostgreSQL, crée les tables sur Neon et y copie tout. Ça comprend ton profil, tes projets, tes certificats, tes images et PDF, tes messages, et même ton **mot de passe admin actuel**.

1. **Arrête le serveur** s'il tourne : dans le terminal où `npm run dev` est lancé, appuie sur **Ctrl + C**.
2. Lance :

   ```
   npm run neon:migrer
   ```

3. Tu dois voir défiler 5 étapes, puis :

   ```
   ✓ Terminé ! Votre portfolio utilise maintenant la base Neon.
   ```

4. Relance `npm run dev` et ouvre http://localhost:3000. Tout doit être là comme avant, car tes données viennent maintenant de Neon.

**Ce que la commande a modifié pour toi :**
- **`prisma/schema.prisma` :** la base passe de `sqlite` à `postgresql`.
- **`.env` :** `DATABASE_URL` pointe maintenant vers Neon, et une ligne `DIRECT_URL` a été ajoutée. L'ancienne ligne est gardée en commentaire.

> **À partir de maintenant, ton ordinateur et le site en ligne utilisent la même base.** Une modification dans l'admin, en local ou en ligne, est enregistrée au même endroit. Le site en ligne se met à jour immédiatement si tu modifies depuis l'admin **en ligne**, et au plus tard 10 minutes après si tu modifies depuis ton ordinateur.

**En cas de problème :**

| Message | Solution |
| --- | --- |
| « Ajoutez d'abord dans .env vos deux adresses Neon » | Refais l'étape 7 de la partie 1, en vérifiant les guillemets et l'orthographe des noms. |
| « prisma generate a échoué » | `npm run dev` tourne encore. Arrête-le avec Ctrl + C et relance la commande. |
| « La base cible contient déjà des données » | La copie a déjà été faite. Pour tout recopier en remplaçant ce qui est sur Neon : `npm run donnees:importer -- --force` |
| Erreur de connexion à Neon | Vérifie ta connexion Internet et les deux adresses copiées. |

---

## Partie 3 : Mettre le code sur GitHub

### 3.1 Créer le dépôt sur GitHub

1. Va sur **https://github.com** et connecte-toi. Si tu n'as pas de compte, crée-le, c'est gratuit.
2. En haut à droite, clique sur **+**, puis **New repository**.
3. Remplis :
   - **Repository name :** `portfolio`
   - **Visibilité :** **Private** (conseillé) ou Public, les deux fonctionnent avec Vercel.
   - **Ne coche pas** « Add a README » ni « .gitignore » : le projet a déjà les siens.
4. Clique sur **Create repository**. GitHub affiche une adresse du type `https://github.com/TON-PSEUDO/portfolio.git`. Garde cette page ouverte.

### 3.2 Envoyer le code

Dans le terminal de VS Code, dossier du projet, lance ces commandes **une par une**.

**Première fois seulement**, indique ton nom et ton e-mail à Git :

```
git config --global user.name "Ton Nom"
git config --global user.email "ton-email@exemple.com"
```

Ensuite :

```
git init
git add .
git status
```

**Vérifie la liste affichée par `git status` :** tu ne dois **pas** y voir `.env`, `dev.db` ni `node_modules`. Ils sont exclus par `.gitignore`. Si tu vois `.env`, **arrête-toi** et ne va pas plus loin : ce fichier contient tes secrets.

Puis :

```
git commit -m "Premier envoi du portfolio"
git branch -M main
git remote add origin https://github.com/TON-PSEUDO/portfolio.git
git push -u origin main
```

Remplace `TON-PSEUDO` par ton nom d'utilisateur GitHub. Au premier `git push`, une fenêtre te demande de te connecter à GitHub : accepte.

Rafraîchis la page du dépôt sur GitHub : tes fichiers doivent apparaître.

---

## Partie 4 : Mettre le site en ligne avec Vercel

### 4.1 Préparer une nouvelle clé secrète

Le site en ligne a besoin de sa propre clé secrète pour les connexions à l'admin. Dans le terminal, lance :

```
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Copie le résultat, une longue suite de caractères. Ce sera ton `AUTH_SECRET` en ligne.

### 4.2 Importer le projet

1. Va sur **https://vercel.com** et clique sur **Sign Up**.
2. Choisis le plan **Hobby** (gratuit), puis **Continue with GitHub**.
3. Autorise Vercel à accéder à ton dépôt `portfolio` (« Only select repositories » suffit).
4. Sur le tableau de bord, clique sur **Add New…**, puis **Project**.
5. À côté de ton dépôt `portfolio`, clique sur **Import**.
6. **Project Name :** choisis un nom, par exemple `emmanuel-portfolio`. Ton adresse sera `https://emmanuel-portfolio.vercel.app`.
7. **Framework Preset :** Vercel détecte **Next.js** tout seul. Ne change rien aux autres réglages de build.

### 4.3 Ajouter les variables d'environnement (avant de déployer)

Toujours sur cette page, ouvre **Environment Variables** et ajoute chaque ligne ci-dessous : le nom à gauche, la valeur à droite, puis **Add**.

| Nom | Valeur | Où la trouver |
| --- | --- | --- |
| `DATABASE_URL` | l'adresse Neon « Pooled » | dans ton `.env`, ligne `DATABASE_URL=` (celle qui contient `-pooler`), **sans les guillemets** |
| `DIRECT_URL` | l'adresse Neon directe | dans ton `.env`, ligne `DIRECT_URL=` |
| `AUTH_SECRET` | la clé générée à l'étape 4.1 | ton terminal |
| `NEXT_PUBLIC_SITE_URL` | `https://emmanuel-portfolio.vercel.app` | l'adresse de ton site (`https://` + nom du projet + `.vercel.app`) |
| `GEMINI_API_KEY` | ta clé Gemini | dans ton `.env`, ligne `GEMINI_API_KEY=` |
| `AI_PROVIDER` | `gemini` | |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | |
| `GEMINI_FALLBACK_MODELS` | `gemini-3.1-flash-lite,gemini-3.8-flash` | |

- **Pas besoin de** `ADMIN_EMAIL` ni `ADMIN_PASSWORD` : ton compte admin a déjà été copié sur Neon avec ton mot de passe actuel.
- **Copie les valeurs sans les guillemets `"`.**

### 4.4 Déployer

1. Clique sur **Deploy**.
2. Attends 2 à 4 minutes. Vercel installe, construit et met en ligne le site.
3. Des confettis apparaissent : c'est en ligne ! Clique sur l'aperçu ou sur **Continue to Dashboard**, puis **Visit**.

---

## Partie 5 : Réglages après le premier déploiement

### 5.1 Vérifier l'adresse du site

Sur le tableau de bord Vercel du projet, regarde l'adresse sous **Domains**.

- **Elle est identique à `NEXT_PUBLIC_SITE_URL` :** parfait, passe à la suite.
- **Elle est différente**, par exemple si le nom était déjà pris :
  1. va dans **Settings**, puis **Environment Variables** ;
  2. modifie `NEXT_PUBLIC_SITE_URL` avec la bonne adresse ;
  3. va dans **Deployments**, clique sur les **…** du dernier déploiement, puis **Redeploy**.

### 5.2 Rapprocher le serveur de la base (conseillé)

Ta base Neon est à Francfort. Pour un site plus rapide, place aussi le serveur Vercel en Europe :

1. Va dans **Settings**, puis **Functions**.
2. Dans **Function Region**, choisis **Frankfurt, Germany (fra1)**.
3. Clique sur **Save**, puis refais un **Redeploy** comme en 5.1.

---

## Partie 6 : Vérifier que tout fonctionne

Coche chaque point sur ton site en ligne :

- [ ] L'animation d'entrée se joue, puis la page d'accueil s'affiche avec ta photo.
- [ ] Les sections Profil, Projets, Parcours, Compétences (et Certificats si tu en as) s'affichent.
- [ ] Un projet s'ouvre quand on clique dessus.
- [ ] **Epiphanie** (bulle en bas à droite) répond à une question.
- [ ] Le formulaire de contact envoie un message.
- [ ] **`/admin`** : tu te connectes avec ton e-mail et **ton mot de passe actuel**.
- [ ] Dans l'admin, une petite modification (par exemple ton accroche) apparaît sur le site après rafraîchissement.
- [ ] Le site s'affiche bien sur ton téléphone.

---

## Partie 7 : Mettre à jour le site plus tard

**Pour modifier ton contenu** (projets, certificats, profil…), utilise l'admin en ligne : `https://ton-site.vercel.app/admin`. Les changements s'affichent tout de suite, sans redéploiement.

**Pour modifier le code** (design, nouvelles fonctionnalités) :

```
git add .
git commit -m "Description de la modification"
git push
```

Vercel détecte l'envoi et remet le site à jour tout seul en 2 à 3 minutes.

---

## Partie 8 : Problèmes fréquents

| Problème | Cause probable | Solution |
| --- | --- | --- |
| Le déploiement échoue avec une erreur de base de données | `DATABASE_URL` ou `DIRECT_URL` manquante ou mal copiée | Vérifie les variables dans **Settings**, puis **Environment Variables** (sans guillemets), et refais un **Redeploy**. |
| Page « Portfolio pas encore initialisé » | La partie 2 n'a pas été faite, ou `DATABASE_URL` pointe vers une autre base | Refais la partie 2, puis vérifie `DATABASE_URL` sur Vercel. |
| Impossible de se connecter à `/admin` | Mot de passe différent de celui que tu crois | Utilise le mot de passe de ton admin **local** au moment de la copie. Après 5 essais ratés, attends 15 minutes. |
| Epiphanie dit « pas encore configurée » | `GEMINI_API_KEY` ou `AI_PROVIDER` manquante sur Vercel | Ajoute-les, puis **Redeploy**. |
| Epiphanie dit « très demandée en ce moment » | Les serveurs gratuits de Google sont surchargés | Rien à faire, ça passe en quelques secondes. Les modèles de secours prennent déjà le relais. |
| Le site met 1 à 2 secondes à répondre après une longue pause | La base gratuite de Neon s'endort quand personne ne visite le site | C'est normal. La visite suivante est rapide. |
| Une modification faite en local n'apparaît pas en ligne | La page en ligne est en cache | Attends 10 minutes, ou fais la modification depuis l'admin **en ligne**. |

---

## Les limites des offres gratuites, à connaître

- **Neon :**
  - un espace de stockage limité (de l'ordre de 0,5 Go), largement suffisant pour un portfolio. Tes images sont compressées automatiquement ; évite seulement d'envoyer des dizaines de PDF très lourds ;
  - la base s'endort après quelques minutes sans visite et se réveille à la visite suivante.
- **Vercel Hobby :** gratuit pour un usage personnel et non commercial, ce qui est le cas d'un portfolio.
- **Gemini :** 500 questions par jour pour Epiphanie (`gemini-3.5-flash-lite`), plus le quota de chaque modèle de secours. Sur l'offre gratuite, Google peut utiliser les conversations pour améliorer ses produits.

Les offres gratuites évoluent : en cas de doute, vérifie sur les sites de Neon, Vercel et Google AI Studio.

---

## Récapitulatif des variables

| Variable | Sur ton ordinateur (`.env`) | Sur Vercel |
| --- | --- | --- |
| `DATABASE_URL` | Neon « Pooled » (rempli par `npm run neon:migrer`) | la même valeur |
| `DIRECT_URL` | Neon directe (rempli par `npm run neon:migrer`) | la même valeur |
| `AUTH_SECRET` | ta clé locale | **une nouvelle** clé (étape 4.1) |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | `https://ton-site.vercel.app` |
| `GEMINI_API_KEY` | ta clé Gemini | la même clé |
| `AI_PROVIDER` | `gemini` | `gemini` |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | `gemini-3.5-flash-lite` |
| `GEMINI_FALLBACK_MODELS` | `gemini-3.1-flash-lite,gemini-3.8-flash` | la même valeur |
| `NEON_DATABASE_URL`, `NEON_DIRECT_URL` | utilisées une seule fois par `npm run neon:migrer` | inutiles |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | utilisées seulement pour créer le premier compte | inutiles |

**Ne publie jamais** le contenu de ton `.env` : pas sur GitHub, pas en capture d'écran, pas dans un message.
