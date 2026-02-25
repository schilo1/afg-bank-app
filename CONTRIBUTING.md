# 🤝 Guide de Contribution - AFG Bank

Merci de votre intérêt pour contribuer à l'application AFG Bank !

## 🌟 Comment Contribuer

### 1. Fork et Clone

```bash
# Fork le repository sur GitHub
# Puis clone votre fork
git clone https://github.com/votre-username/afg-bank-app.git
cd afg-bank-app
```

### 2. Créer une branche

```bash
# Créer une branche pour votre fonctionnalité
git checkout -b feature/ma-nouvelle-fonctionnalite

# Ou pour un bug fix
git checkout -b fix/correction-bug
```

### 3. Installer et configurer

```bash
# Installer les dépendances
npm install

# Copier le fichier d'environnement
cp .env.example .env

# Configurer la base de données
npx prisma db push
npm run seed
```

### 4. Développer

Respectez les conventions de code du projet :

#### Naming Conventions
```typescript
// Components: PascalCase
AccountForm.tsx
UserProfile.tsx

// Functions: camelCase
const fetchAccounts = () => {}
const handleSubmit = () => {}

// Constants: UPPER_SNAKE_CASE
const API_BASE_URL = '...'
const MAX_RETRY_ATTEMPTS = 3

// Types/Interfaces: PascalCase
interface AccountRecord {}
type UserRole = 'admin' | 'user'
```

#### Structure de fichier
```typescript
'use client' // Si nécessaire

// 1. Imports externes
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

// 2. Imports types
import { AccountRecord } from '@/types'

// 3. Imports composants
import { Navbar } from '@/components'

// 4. Types locaux
interface Props {
  data: AccountRecord
}

// 5. Composant
export default function Component({ data }: Props) {
  // États
  const [state, setState] = useState()
  
  // Effets
  useEffect(() => {}, [])
  
  // Handlers
  const handleClick = () => {}
  
  // Render
  return <div>...</div>
}
```

### 5. Tester

```bash
# Lancer l'application
npm run dev

# Tester vos modifications
# Vérifier le linting
npm run lint

# Build pour vérifier qu'il n'y a pas d'erreurs
npm run build
```

### 6. Commit

Utilisez des messages de commit clairs et descriptifs :

```bash
# Format: type(scope): description

# Types:
# feat: Nouvelle fonctionnalité
# fix: Correction de bug
# docs: Documentation
# style: Formatage, points-virgules manquants, etc.
# refactor: Refactoring du code
# test: Ajout de tests
# chore: Tâches de maintenance

# Exemples:
git commit -m "feat(dashboard): ajouter filtre par date"
git commit -m "fix(auth): corriger la validation email"
git commit -m "docs(readme): mettre à jour les instructions"
```

### 7. Push et Pull Request

```bash
# Push votre branche
git push origin feature/ma-nouvelle-fonctionnalite

# Créer une Pull Request sur GitHub
```

## 📋 Checklist Pull Request

Avant de soumettre votre PR, assurez-vous que :

- [ ] Le code compile sans erreurs (`npm run build`)
- [ ] Le linting passe (`npm run lint`)
- [ ] Les tests passent (si applicable)
- [ ] La documentation est à jour
- [ ] Les commits suivent la convention
- [ ] Le code est commenté si nécessaire
- [ ] Pas de console.log oubliés
- [ ] Pas de TODO non résolus

## 🎨 Standards de Code

### TypeScript
- Utiliser le typage strict
- Éviter `any`, préférer `unknown`
- Définir les interfaces pour les props
- Exporter les types réutilisables

### React
- Préférer les functional components
- Utiliser les hooks appropriés
- Mémoiser les calculs coûteux (`useMemo`)
- Mémoiser les callbacks (`useCallback`)

### Tailwind CSS
- Utiliser les classes utilitaires
- Créer des composants réutilisables
- Respecter la charte graphique AFG

### Prisma
- Nommer les modèles en PascalCase
- Indexer les champs fréquemment requêtés
- Documenter les relations complexes

## 🐛 Signaler un Bug

### Template de Bug Report

```markdown
**Description**
Description claire et concise du bug.

**Reproduction**
Étapes pour reproduire :
1. Aller sur '...'
2. Cliquer sur '...'
3. Scroller jusqu'à '...'
4. Voir l'erreur

**Comportement attendu**
Description de ce qui devrait se passer.

**Screenshots**
Si applicable, ajoutez des captures d'écran.

**Environnement**
- OS: [e.g. macOS 13.0]
- Browser: [e.g. Chrome 120]
- Node: [e.g. 18.17.0]

**Contexte additionnel**
Tout autre contexte utile.
```

## 💡 Proposer une Fonctionnalité

### Template de Feature Request

```markdown
**Problème**
Décrivez le problème que cette fonctionnalité résoudrait.

**Solution proposée**
Description claire de ce que vous voulez.

**Alternatives**
Autres solutions que vous avez envisagées.

**Contexte additionnel**
Screenshots, mockups, etc.
```

## 📚 Ressources

### Documentation
- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [NextAuth.js Docs](https://next-auth.js.org)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)

### Outils
- [Prisma Studio](https://www.prisma.io/studio) - GUI pour la DB
- [React DevTools](https://react.dev/learn/react-developer-tools)
- [Tailwind CSS IntelliSense](https://marketplace.visualstudio.com/items?itemName=bradlc.vscode-tailwindcss)

## 🔒 Sécurité

Si vous découvrez une faille de sécurité, **NE PAS** créer d'issue publique.
Contactez directement l'équipe : security@afgbank.com

## 📝 Code of Conduct

### Nos engagements

- Traiter tout le monde avec respect
- Accepter les critiques constructives
- Se concentrer sur ce qui est meilleur pour la communauté
- Faire preuve d'empathie envers les autres

### Comportements inacceptables

- Langage ou images à caractère sexuel
- Trolling, commentaires insultants
- Harcèlement public ou privé
- Publication d'informations privées

## 🏅 Contributeurs

Un grand merci à tous nos contributeurs !

<!-- Liste à venir -->

## ❓ Questions

Des questions ? N'hésitez pas à :
- Ouvrir une issue
- Rejoindre notre Slack (lien à venir)
- Envoyer un email : dev@afgbank.com

---

**Merci de contribuer à AFG Bank ! 🚀**
