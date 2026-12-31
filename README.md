# Portfolio · N'Franni Yobouet Emmanuel

Portfolio fullstack avec espace d'administration : projets, images, liens GitHub et démo, parcours, compétences, CV et messages se gèrent depuis `/admin`, sans toucher au code.

**Stack** : Next.js 15 (App Router, Server Actions) · TypeScript · Tailwind CSS 4 · Prisma 6 · SQLite (local) ou PostgreSQL (production) · JWT (jose) · bcrypt · Zod.

## Démarrer en local

```bash
npm install
npm run setup      # crée la base et la remplit avec le contenu du CV (une seule fois)
npm run dev
```

- Site : http://localhost:3000
- Admin : http://localhost:3000/admin, avec les identifiants `ADMIN_EMAIL` et `ADMIN_PASSWORD` du fichier `.env`

> Changez le mot de passe dès la première connexion, dans **Admin → Sécurité**.

## Ce que l'admin permet

| Page | Contenu |
| --- | --- |
| Tableau de bord | Chiffres, derniers messages, liste « à faire », nettoyage des fichiers inutilisés |
| Profil & liens | Nom, titre, accroche, bio, photo, CV PDF, téléphones, GitHub, LinkedIn, site, disponibilité, chiffres clés, langues, loisirs, bandeau défilant |
| Projets | Création et édition : titre, année, contexte, rôle, résumé, étude de cas, technologies (qui servent aussi de filtres), GitHub, démo, couverture, galerie réordonnable, publié ou brouillon, à la une, ordre |
| Parcours | Expériences et formations |
| Certificats | Intitulé, organisme, date, identifiant, lien de vérification, compétences validées, image (agrandie au clic) et PDF. Envoyer le PDF remplit le formulaire automatiquement (lecture par Claude, ou du texte du PDF sans clé d'API) et crée l'image à partir de la 1re page. La section « Certifications » n'apparaît sur le site qu'à partir du premier certificat publié |
| Compétences | Groupes de compétences |
| Messages | Messages reçus via le formulaire de contact (lu ou non lu, réponse, suppression) |
| Sécurité | Changement du mot de passe |

Les images sont **compressées automatiquement dans le navigateur** (WebP, 2000 px maximum) puis stockées en base : aucun service externe n'est nécessaire.

Dans l'étude de cas d'un projet, `## ` crée un intertitre, `- ` une puce, et une ligne vide sépare deux paragraphes.

## Sécurité

- Session admin dans un cookie JWT `httpOnly`, `sameSite=lax` et `secure` en production, valable 7 jours.
- Double vérification : le middleware protège `/admin` et `/api/admin`, puis chaque action serveur revérifie la session.
- Mots de passe hachés avec bcrypt (coût 12), tentatives de connexion limitées (5 par tranche de 15 minutes).
- Validation Zod côté serveur et liens limités à `http` et `https` (pas de `javascript:`).
- Uploads filtrés par type (images et PDF) et par taille (20 Mo). Au-delà de 3 Mo, le fichier est envoyé en plusieurs morceaux (Vercel refuse les requêtes de plus de 4,5 Mo).
- En-têtes de sécurité : `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`.
- Anti-spam du formulaire de contact par champ piège (« pot de miel »).

## Assistante IA « Epiphanie »

Une bulle en bas à droite du site permet aux visiteurs de discuter avec **Epiphanie**, l'assistante IA du portfolio. Elle répond à partir du profil, des projets publiés, du parcours et des compétences : quand vous modifiez quelque chose dans l'admin, elle le sait aussitôt.

- **IA gratuite (recommandé) : Google Gemini.** Créez une clé gratuite sur https://aistudio.google.com (bouton « Get API key »), puis mettez-la dans `GEMINI_API_KEY` du fichier `.env` (et dans les variables d'environnement de Vercel en production). Modèle par défaut : `gemini-3.5-flash-lite` (`GEMINI_MODEL`). L'offre gratuite a des limites par minute et par jour, et Google peut utiliser les échanges pour améliorer ses produits.
- **Ou Claude (payant, à l'usage) :** laissez `GEMINI_API_KEY` vide et utilisez `ant auth login` en local, ou `ANTHROPIC_API_KEY`. Modèle : `ASSISTANT_MODEL` (par défaut `claude-haiku-5-5`, quelques centimes par mois ; `claude-opus-5-5` pour le plus puissant).
- **Forcer un fournisseur :** `AI_PROVIDER="gemini"` ou `AI_PROVIDER="anthropic"`.
- **Lecture des certificats :** même fournisseur et même clé qu'Epiphanie.
- **Réglages dans l'admin (Profil) :** activer ou masquer Epiphanie, et lui donner des informations en plus (tarifs, mode de travail…).
- **Protection :** 25 messages par visiteur toutes les 10 minutes, 2000 caractères par message, appels depuis d'autres sites refusés.

## Mettre en ligne (Vercel et Neon, gratuits)

Toutes les étapes sont détaillées dans **[guide.md](guide.md)** : création de la base Neon, copie des données (`npm run neon:migrer`), envoi sur GitHub, déploiement sur Vercel et configuration.

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` puis `npm start` | Build et serveur de production |
| `npm run setup` | Crée les tables et lance le seed |
| `npm run db:studio` | Explore la base dans le navigateur (Prisma Studio) |
| `npm run typecheck` | Vérification TypeScript |
