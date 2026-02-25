# 📁 Index des Fichiers - AFG Bank Application

## 📋 Vue d'ensemble

Ce document liste tous les fichiers du projet avec leur description et leur rôle.

---

## 🔧 Configuration

### `package.json`
- **Rôle** : Dépendances et scripts npm
- **Contient** : Next.js, React, Prisma, NextAuth, Tailwind, TypeScript

### `tsconfig.json`
- **Rôle** : Configuration TypeScript
- **Contient** : Options de compilation, paths aliases

### `next.config.js`
- **Rôle** : Configuration Next.js
- **Contient** : Options du framework

### `tailwind.config.js`
- **Rôle** : Configuration Tailwind CSS
- **Contient** : Couleurs AFG, fonts, animations personnalisées

### `postcss.config.js`
- **Rôle** : Configuration PostCSS
- **Contient** : Plugins Tailwind et Autoprefixer

### `.eslintrc.json`
- **Rôle** : Configuration ESLint
- **Contient** : Règles de linting

### `.gitignore`
- **Rôle** : Fichiers à ignorer par Git
- **Contient** : node_modules, .env, .next, etc.

### `.env.example`
- **Rôle** : Template de variables d'environnement
- **Contient** : DATABASE_URL, NEXTAUTH_SECRET, etc.

### `.env.production.example`
- **Rôle** : Template pour production
- **Contient** : Variables d'environnement de production

### `docker-compose.yml`
- **Rôle** : Configuration Docker pour PostgreSQL
- **Contient** : Service PostgreSQL avec volumes

---

## 🗄️ Base de données (Prisma)

### `prisma/schema.prisma`
- **Rôle** : Schéma de la base de données
- **Contient** :
  - Model User (authentification)
  - Model AccountRecord (données bancaires)
  - Relations et index

### `prisma/seed.js`
- **Rôle** : Script de seed
- **Contient** :
  - Création utilisateur admin
  - 3 comptes de test
  - Données d'exemple

---

## 🎨 Frontend

### `src/app/globals.css`
- **Rôle** : Styles CSS globaux
- **Contient** :
  - Import fonts (Work Sans)
  - Variables CSS AFG
  - Classes utilitaires personnalisées
  - Animations
  - Scrollbar custom

### `src/app/layout.tsx`
- **Rôle** : Layout racine de l'application
- **Contient** :
  - Configuration fonts
  - Metadata
  - Structure HTML

### `src/app/page.tsx`
- **Rôle** : Page d'accueil
- **Contient** : Redirection vers /auth/signin

---

## 🔐 Authentification

### `src/app/auth/layout.tsx`
- **Rôle** : Layout pour pages d'auth
- **Contient** : SessionProvider wrapper

### `src/app/auth/signin/page.tsx`
- **Rôle** : Page de connexion
- **Contient** :
  - Formulaire de login
  - Design split-screen
  - Animations Framer Motion
  - Branding AFG Bank

### `src/app/api/auth/[...nextauth]/route.ts`
- **Rôle** : Configuration NextAuth
- **Contient** :
  - Credentials provider
  - JWT callbacks
  - Session strategy
  - Password verification

---

## 📊 Dashboard

### `src/app/dashboard/layout.tsx`
- **Rôle** : Layout du dashboard
- **Contient** : SessionProvider pour routes protégées

### `src/app/dashboard/page.tsx`
- **Rôle** : Page principale du dashboard
- **Contient** :
  - Liste des comptes en tableau
  - Recherche et filtres
  - Pagination
  - Stats et métriques
  - Intégration avec AccountForm

---

## 🧩 Composants

### `src/components/Navbar.tsx`
- **Rôle** : Barre de navigation
- **Contient** :
  - Logo AFG Bank
  - Info utilisateur
  - Bouton déconnexion
  - Design responsive

### `src/components/AccountForm.tsx`
- **Rôle** : Formulaire de création/édition
- **Contient** :
  - Modal avec overlay
  - 18 champs de données
  - Validation temps réel
  - Sections organisées
  - Animations
  - Gestion erreurs

---

## 🔌 API Routes

### `src/app/api/accounts/route.ts`
- **Rôle** : API CRUD pour les comptes
- **Contient** :
  - GET : Liste avec pagination, recherche, filtres
  - POST : Création nouveau compte
  - Protection par session
  - Validation données

---

## 🛠️ Utilitaires

### `src/lib/prisma.ts`
- **Rôle** : Client Prisma singleton
- **Contient** : Configuration réutilisable du client

### `src/types/index.ts`
- **Rôle** : Types TypeScript
- **Contient** :
  - AccountRecordFormData
  - AccountRecord
  - User

### `src/middleware.ts`
- **Rôle** : Middleware Next.js
- **Contient** : Protection routes /dashboard

---

## 📚 Documentation

### `README.md`
- **Rôle** : Documentation principale
- **Contient** :
  - Vue d'ensemble du projet
  - Guide d'installation complet
  - Structure du projet
  - API endpoints
  - Configuration
  - Déploiement

### `QUICKSTART.md`
- **Rôle** : Guide de démarrage rapide
- **Contient** :
  - Installation en 5 min
  - Checklist
  - Troubleshooting basique

### `ARCHITECTURE.md`
- **Rôle** : Documentation technique
- **Contient** :
  - Architecture détaillée
  - Stack technique
  - Flux de données
  - Conventions de code
  - Performance
  - Sécurité

### `VISUAL_GUIDE.md`
- **Rôle** : Guide visuel
- **Contient** :
  - Wireframes ASCII
  - Charte graphique
  - Flux utilisateur
  - Cas d'usage

### `CONTRIBUTING.md`
- **Rôle** : Guide de contribution
- **Contient** :
  - Processus de contribution
  - Standards de code
  - Conventions commits
  - Code of conduct

### `FAQ.md`
- **Rôle** : Foire aux questions
- **Contient** :
  - Questions fréquentes
  - Solutions aux problèmes
  - Troubleshooting
  - Tips & tricks

---

## 🚀 Scripts

### `deploy.sh`
- **Rôle** : Script de déploiement automatisé
- **Contient** :
  - Vérifications prérequis
  - Installation dépendances
  - Configuration DB
  - Build application

---

## 📊 Statistiques du Projet

```
Total des fichiers : 30+
Lignes de code : ~3,500+
Composants React : 3
API Routes : 2
Models Prisma : 2
Pages : 3
```

## 🔍 Fichiers par Catégorie

### Configuration (8 fichiers)
- package.json
- tsconfig.json
- next.config.js
- tailwind.config.js
- postcss.config.js
- .eslintrc.json
- .gitignore
- docker-compose.yml

### Backend (4 fichiers)
- prisma/schema.prisma
- prisma/seed.js
- src/lib/prisma.ts
- src/middleware.ts

### API (2 fichiers)
- src/app/api/auth/[...nextauth]/route.ts
- src/app/api/accounts/route.ts

### Frontend (11 fichiers)
- src/app/globals.css
- src/app/layout.tsx
- src/app/page.tsx
- src/app/auth/layout.tsx
- src/app/auth/signin/page.tsx
- src/app/dashboard/layout.tsx
- src/app/dashboard/page.tsx
- src/components/Navbar.tsx
- src/components/AccountForm.tsx
- src/types/index.ts
- src/middleware.ts

### Documentation (6 fichiers)
- README.md
- QUICKSTART.md
- ARCHITECTURE.md
- VISUAL_GUIDE.md
- CONTRIBUTING.md
- FAQ.md

### Scripts (1 fichier)
- deploy.sh

---

## 🎯 Fichiers Essentiels pour Démarrer

Si vous êtes nouveau sur le projet, commencez par lire dans cet ordre :

1. **README.md** - Vue d'ensemble
2. **QUICKSTART.md** - Installation rapide
3. **src/app/dashboard/page.tsx** - Code principal
4. **prisma/schema.prisma** - Structure données
5. **ARCHITECTURE.md** - Détails techniques

---

## 🔗 Dépendances entre Fichiers

```
package.json
    ├── next.config.js
    ├── tsconfig.json
    └── tailwind.config.js
        └── src/app/globals.css

prisma/schema.prisma
    ├── src/lib/prisma.ts
    └── src/app/api/**/*.ts

src/app/layout.tsx
    ├── src/app/globals.css
    └── src/app/page.tsx

src/app/dashboard/page.tsx
    ├── src/components/Navbar.tsx
    ├── src/components/AccountForm.tsx
    ├── src/types/index.ts
    └── src/app/api/accounts/route.ts
```

---

## 💡 Notes Importantes

### Fichiers à NE PAS modifier directement :
- `node_modules/` - Géré par npm
- `.next/` - Généré par Next.js
- `prisma/migrations/` - Géré par Prisma

### Fichiers à personnaliser :
- `.env` - VOS variables d'environnement
- `src/app/globals.css` - Styles personnalisés
- `prisma/seed.js` - Données de test

### Fichiers sensibles (ne pas commit) :
- `.env`
- `.env.local`
- `.env.production`

---

**Dernière mise à jour : Février 2024**
**Maintenu par : Équipe AFG Bank Tech**
