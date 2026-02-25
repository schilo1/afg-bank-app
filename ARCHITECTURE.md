# 🏗️ Architecture AFG Bank - Documentation Technique

## Vue d'ensemble

Application bancaire moderne construite avec Next.js 14, utilisant l'App Router pour une architecture server-first optimale.

## Stack Technique

### Frontend
- **Next.js 14** - Framework React avec App Router
- **TypeScript** - Typage statique pour plus de sécurité
- **Tailwind CSS** - Framework CSS utility-first
- **Framer Motion** - Animations fluides et performantes
- **Lucide React** - Icônes modernes et légères

### Backend
- **Next.js API Routes** - Endpoints RESTful intégrés
- **Prisma** - ORM moderne pour PostgreSQL
- **NextAuth.js** - Authentification sécurisée
- **bcrypt** - Hashage des mots de passe

### Database
- **PostgreSQL 14+** - Base de données relationnelle robuste
- **Prisma Client** - Requêtes type-safe

## Architecture des dossiers

```
src/
├── app/                    # App Router (Next.js 14)
│   ├── api/               # API Routes
│   │   ├── auth/          # Authentification NextAuth
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts
│   │   └── accounts/      # CRUD Comptes
│   │       └── route.ts
│   ├── auth/              # Pages d'authentification
│   │   └── signin/
│   │       └── page.tsx
│   ├── dashboard/         # Dashboard protégé
│   │   ├── layout.tsx    # Layout avec SessionProvider
│   │   └── page.tsx      # Page principale
│   ├── globals.css        # Styles globaux
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Page d'accueil
├── components/            # Composants réutilisables
│   ├── Navbar.tsx
│   └── AccountForm.tsx
├── lib/                   # Utilitaires
│   └── prisma.ts         # Client Prisma singleton
├── types/                 # Types TypeScript
│   └── index.ts
└── middleware.ts          # Middleware de protection routes
```

## Flux d'authentification

```
1. User → /auth/signin
2. Formulaire → credentials (email, password)
3. NextAuth → Prisma → PostgreSQL
4. Vérification bcrypt
5. JWT Session créée
6. Redirection → /dashboard
7. Middleware vérifie session sur routes protégées
```

## Modèles de données

### User
```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String   (bcrypt hashed)
  name      String?
  role      String   @default("user")
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### AccountRecord
```prisma
model AccountRecord {
  id                    String    @id @default(cuid())
  numero                Int       @unique @default(autoincrement())
  codeSuccursale        String
  numeroCompte          String    (indexé)
  numeroClient          String    (indexé)
  nomDuCompte           String
  dateOuverture         DateTime
  classeDeCompte        String
  customerType          String
  rm                    String
  checkerName           String
  dateDeTraitement      DateTime
  anomalies             String?
  anomaliesIdentifiees  String?
  statut                String    (indexé)
  deadline              DateTime?
  dateDeCorrection      DateTime?
  reseauAgence          String
  autresObservations    String?
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt
  createdBy             String?
}
```

## API Endpoints

### POST /api/auth/signin
**Authentification utilisateur**

Request:
```json
{
  "email": "user@afgbank.com",
  "password": "password123"
}
```

Response:
```json
{
  "user": {
    "id": "...",
    "email": "user@afgbank.com",
    "name": "User Name"
  }
}
```

### GET /api/accounts
**Liste paginée des comptes**

Query params:
- `page`: numéro de page (défaut: 1)
- `limit`: nombre par page (défaut: 10)
- `search`: terme de recherche
- `statut`: filtre par statut

Response:
```json
{
  "accounts": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "pages": 5
  }
}
```

### POST /api/accounts
**Créer un nouveau compte**

Request:
```json
{
  "codeSuccursale": "ABJ-001",
  "numeroCompte": "CI025810001234567890",
  "numeroClient": "CLI-2024-001",
  "nomDuCompte": "KOUAME JEAN",
  "dateOuverture": "2024-01-15",
  "classeDeCompte": "Compte Courant",
  "customerType": "Particulier",
  "rm": "TRAORE Aminata",
  "checkerName": "DIALLO Mohamed",
  "dateDeTraitement": "2024-02-01",
  "statut": "En attente",
  "reseauAgence": "Plateau"
}
```

## Composants principaux

### Navbar
- Logo AFG Bank
- Informations utilisateur
- Bouton de déconnexion

### AccountForm
- Modal avec overlay
- Formulaire multi-sections
- Validation en temps réel
- Gestion des erreurs
- Animations Framer Motion

### Dashboard Page
- Liste des comptes en tableau
- Recherche et filtres
- Pagination
- Gestion d'état avec hooks

## Sécurité

### Authentification
- Sessions JWT stockées en cookies httpOnly
- CSRF protection automatique (NextAuth)
- Passwords hashés avec bcrypt (10 rounds)

### API
- Toutes les routes protégées par session check
- Validation des données côté serveur
- Types TypeScript stricts

### Base de données
- Index sur champs fréquemment requêtés
- Transactions pour opérations critiques
- Validation des contraintes

## Performance

### Optimisations
- Server Components par défaut (App Router)
- Code splitting automatique (Next.js)
- Image optimization (next/image)
- Font optimization (next/font)
- CSS-in-JS avec Tailwind (zero-runtime)

### Caching
- Static generation pour pages publiques
- ISR (Incremental Static Regeneration) possible
- Client-side cache pour requêtes répétées

## Styling

### Système de design
- Variables CSS pour couleurs AFG
- Classes utilitaires Tailwind
- Composants réutilisables avec @layer
- Animations CSS personnalisées

### Thème AFG Bank
```css
:root {
  --afg-navy: #001051;    /* Bleu marine */
  --afg-green: #00AD00;   /* Vert action */
  --afg-red: #E20000;     /* Rouge alerte */
}
```

### Classes communes
- `.btn-primary` - Boutons verts
- `.btn-secondary` - Boutons bleu marine
- `.input-field` - Champs de formulaire
- `.card` - Cartes avec ombre

## Conventions de code

### Naming
- Components: PascalCase (`AccountForm.tsx`)
- Functions: camelCase (`fetchAccounts`)
- Constants: UPPER_SNAKE_CASE (`DATABASE_URL`)
- Types: PascalCase (`AccountRecord`)

### Structure fichiers
```typescript
// 1. Imports externes
import { useState } from 'react'

// 2. Imports internes
import { AccountRecord } from '@/types'

// 3. Types/Interfaces
interface Props {
  ...
}

// 4. Composant
export default function Component() {
  // States
  // Effects
  // Handlers
  // Render
}
```

## Testing (à implémenter)

### Tests recommandés
- Unit tests: Jest + React Testing Library
- Integration tests: Playwright
- E2E tests: Cypress
- API tests: Supertest

### Structure tests
```
__tests__/
├── components/
│   ├── Navbar.test.tsx
│   └── AccountForm.test.tsx
├── api/
│   └── accounts.test.ts
└── e2e/
    └── auth-flow.spec.ts
```

## Déploiement

### Environnements recommandés
- **Development**: localhost
- **Staging**: Vercel Preview
- **Production**: Vercel ou AWS

### Checklist pré-déploiement
- [ ] Variables d'environnement configurées
- [ ] Base de données provisionnée
- [ ] Migrations exécutées
- [ ] Build réussi (`npm run build`)
- [ ] Tests passés
- [ ] HTTPS activé
- [ ] Monitoring configuré

## Monitoring & Logs

### Recommandations
- **Error tracking**: Sentry
- **Analytics**: Vercel Analytics
- **Logs**: Winston ou Pino
- **Uptime**: UptimeRobot

## Roadmap

### Phase 1 (Actuel) ✅
- Authentification
- CRUD Comptes
- Dashboard basique

### Phase 2 (À venir)
- Export Excel/CSV
- Graphiques et statistiques
- Gestion des permissions
- Historique des modifications

### Phase 3 (Future)
- API publique avec tokens
- Webhooks
- Intégrations externes
- Mobile app

## Maintenance

### Updates régulières
```bash
# Mettre à jour les dépendances
npm update

# Vérifier les vulnérabilités
npm audit

# Prisma
npx prisma migrate deploy
```

### Backup base de données
```bash
# Export
pg_dump afg_bank_db > backup.sql

# Restore
psql afg_bank_db < backup.sql
```

---

**Documentation maintenue par l'équipe AFG Bank Tech**
