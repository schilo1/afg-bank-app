# 🏦 AFG Bank - Application de Gestion des Comptes

Application Next.js moderne pour la gestion des comptes bancaires AFG Bank avec authentification, formulaires dynamiques et interface professionnelle.

## ✨ Fonctionnalités

- 🔐 **Authentification sécurisée** avec NextAuth.js
- 📝 **Formulaires complets** pour l'enregistrement des comptes
- 🔍 **Recherche et filtrage** avancés
- 📊 **Tableau de bord** intuitif avec statistiques
- 🎨 **Design professionnel** aux couleurs AFG Bank (#001051, #00AD00, #E20000)
- 📱 **Interface responsive** adaptée mobile et desktop
- ⚡ **Animations fluides** avec Framer Motion
- 🗄️ **Base de données PostgreSQL** avec Prisma ORM

## 🚀 Installation

### Prérequis

- Node.js 18+ 
- PostgreSQL 14+
- npm ou yarn

### 1. Cloner et installer les dépendances

```bash
cd afg-bank-app
npm install
```

### 2. Configuration de la base de données

Créez une base de données PostgreSQL :

```sql
CREATE DATABASE afg_bank_db;
```

### 3. Configuration des variables d'environnement

Copiez le fichier `.env.example` et renommez-le en `.env` :

```bash
cp .env.example .env
```

Modifiez les valeurs dans `.env` :

```env
# Database
DATABASE_URL="postgresql://votre_user:votre_password@localhost:5432/afg_bank_db?schema=public"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="votre-secret-securise-changez-le"

# Node
NODE_ENV="development"
```

⚠️ **Important** : Générez un secret sécurisé pour `NEXTAUTH_SECRET` :

```bash
openssl rand -base64 32
```

### 4. Migrations et seed de la base de données

```bash
# Générer le client Prisma
npx prisma generate

# Créer les tables
npx prisma db push

# (Optionnel) Seed avec des données de test
node prisma/seed.js
```

### 5. Lancer l'application

```bash
npm run dev
```

L'application sera accessible sur : **http://localhost:3000**

## 👤 Connexion

Si vous avez exécuté le script de seed, utilisez ces identifiants :

- **Email** : `admin@afgbank.com`
- **Mot de passe** : `admin123`

## 📂 Structure du projet

```
afg-bank-app/
├── prisma/
│   ├── schema.prisma        # Schéma de la base de données
│   └── seed.js              # Script de seed
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/        # Routes NextAuth
│   │   │   └── accounts/    # API CRUD comptes
│   │   ├── auth/
│   │   │   └── signin/      # Page de connexion
│   │   ├── dashboard/       # Tableau de bord
│   │   ├── globals.css      # Styles globaux
│   │   └── layout.tsx       # Layout principal
│   ├── components/
│   │   ├── Navbar.tsx       # Barre de navigation
│   │   └── AccountForm.tsx  # Formulaire de compte
│   ├── lib/
│   │   └── prisma.ts        # Configuration Prisma
│   └── types/
│       └── index.ts         # Types TypeScript
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── next.config.js
```

## 🎨 Charte graphique AFG Bank

- **Bleu marine** : `#001051` - Couleur principale
- **Vert** : `#00AD00` - Boutons d'action
- **Rouge** : `#E20000` - Alertes et erreurs
- **Blanc** : `#FFFFFF` - Fond et textes
- **Typographie** : Work Sans (alternative à Mark Pro)

## 🔧 Scripts disponibles

```bash
# Développement
npm run dev

# Build de production
npm run build

# Lancer en production
npm run start

# Linting
npm run lint

# Prisma Studio (interface graphique DB)
npx prisma studio

# Générer le client Prisma
npx prisma generate

# Créer une migration
npx prisma migrate dev --name nom_migration
```

## 📊 Modèles de données

### User (Utilisateurs)
- id, email, password, name, role
- Authentification et gestion des accès

### AccountRecord (Comptes bancaires)
- Numéro, Code succursale, Numéro compte/client
- Nom du compte, Dates (ouverture, traitement, deadline, correction)
- Type client, Classe compte, RM, Checker
- Anomalies, Statut, Réseau agence, Observations

## 🔒 Sécurité

- Mots de passe hashés avec bcrypt
- Sessions JWT avec NextAuth.js
- Protection CSRF intégrée
- Validation des entrées côté serveur
- Routes API protégées par authentification

## 🌐 API Endpoints

### Authentification
- `POST /api/auth/signin` - Connexion
- `POST /api/auth/signout` - Déconnexion

### Comptes
- `GET /api/accounts` - Liste des comptes (avec pagination, recherche, filtres)
- `POST /api/accounts` - Créer un compte
- `GET /api/accounts/[id]` - Détails d'un compte
- `PUT /api/accounts/[id]` - Modifier un compte
- `DELETE /api/accounts/[id]` - Supprimer un compte

## 📱 Fonctionnalités principales

### Dashboard
- Vue d'ensemble des comptes
- Recherche par numéro de compte, client, nom
- Filtrage par statut
- Pagination
- Export de données

### Formulaire de compte
- Validation en temps réel
- Champs obligatoires et optionnels
- Gestion des anomalies
- Dates et deadlines
- Interface modale élégante

### Système de statuts
- En attente (jaune)
- En cours (bleu)
- Corrigé (vert)
- Validé (vert AFG)
- Rejeté (rouge)

## 🚢 Déploiement

### Vercel (Recommandé)

```bash
# Installer Vercel CLI
npm i -g vercel

# Déployer
vercel
```

### Variables d'environnement à configurer sur Vercel :
- `DATABASE_URL`
- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`

## 🔄 Mises à jour futures

- [ ] Export Excel/CSV des données
- [ ] Tableau de bord avec graphiques
- [ ] Notifications en temps réel
- [ ] Gestion des rôles et permissions
- [ ] Historique des modifications
- [ ] Impression de rapports
- [ ] API REST documentation avec Swagger

## 💡 Support

Pour toute question ou problème :
1. Vérifiez que PostgreSQL est bien lancé
2. Vérifiez les variables d'environnement
3. Consultez les logs dans la console

## 📝 License

© 2024 AFG Bank. Tous droits réservés.

---

**Développé avec ❤️ pour AFG Bank**
