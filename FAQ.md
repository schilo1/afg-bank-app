# ❓ FAQ - AFG Bank Application

## Installation & Configuration

### Q: Quels sont les prérequis pour installer l'application ?
**R:** Vous avez besoin de :
- Node.js version 18 ou supérieure
- PostgreSQL version 14 ou supérieure
- npm ou yarn
- Un éditeur de code (VS Code recommandé)

### Q: Comment installer PostgreSQL rapidement ?
**R:** Plusieurs options :
```bash
# Option 1: Docker (recommandé)
docker-compose up -d

# Option 2: Installation locale
# macOS (Homebrew)
brew install postgresql@14
brew services start postgresql@14

# Ubuntu/Debian
sudo apt-get install postgresql-14

# Windows
# Télécharger depuis postgresql.org
```

### Q: Erreur "Cannot connect to database"
**R:** Vérifications :
1. PostgreSQL est-il lancé ? `pg_isready`
2. DATABASE_URL correct dans .env ?
3. Base de données créée ? `createdb afg_bank_db`
4. Firewall bloquant le port 5432 ?

### Q: Comment générer NEXTAUTH_SECRET ?
**R:** 
```bash
# Linux/macOS
openssl rand -base64 32

# Windows (PowerShell)
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))

# Ou utilisez un générateur en ligne
https://generate-secret.vercel.app/32
```

## Utilisation

### Q: Comment créer le premier utilisateur admin ?
**R:** 
```bash
# Option 1: Via seed
npm run seed

# Option 2: Manuellement via Prisma Studio
npx prisma studio
# Puis créer un user avec password hashé
```

### Q: Comment hasher un mot de passe manuellement ?
**R:**
```javascript
// Dans Node.js
const bcrypt = require('bcrypt');
const hashed = await bcrypt.hash('votre-mot-de-passe', 10);
console.log(hashed);
```

### Q: Puis-je changer le port de l'application ?
**R:** Oui :
```bash
# Temporaire
npm run dev -- -p 3001

# Permanent: ajouter dans .env
PORT=3001
```

### Q: Comment réinitialiser la base de données ?
**R:**
```bash
# ATTENTION: Cela supprime toutes les données !
npx prisma migrate reset

# Ou manuellement
psql -c "DROP DATABASE afg_bank_db;"
psql -c "CREATE DATABASE afg_bank_db;"
npx prisma db push
npm run seed
```

## Fonctionnalités

### Q: Comment exporter les données en Excel/CSV ?
**R:** Cette fonctionnalité est en développement. Pour l'instant :
```javascript
// Workaround: Copier le tableau et coller dans Excel
// Ou utiliser l'API directement
fetch('/api/accounts')
  .then(r => r.json())
  .then(data => console.table(data.accounts))
```

### Q: Puis-je modifier un compte existant ?
**R:** Actuellement, seule la création et la consultation sont implémentées.
L'édition sera ajoutée dans une prochaine version. Workaround :
- Créer un nouveau compte avec les bonnes infos
- Supprimer l'ancien via Prisma Studio

### Q: Comment rechercher efficacement ?
**R:** La recherche fonctionne sur :
- Numéro de compte (partiel ou complet)
- Numéro client
- Nom du compte
Astuce : Tapez au moins 3 caractères pour de meilleurs résultats

### Q: Les filtres sont-ils cumulatifs ?
**R:** Oui ! Vous pouvez :
- Rechercher "KOUAME"
- + Filtrer par statut "Validé"
- Les deux s'appliquent simultanément

## Sécurité

### Q: Les mots de passe sont-ils sécurisés ?
**R:** Oui :
- Hashés avec bcrypt (10 rounds)
- Jamais stockés en clair
- Sessions JWT avec httpOnly cookies
- Protection CSRF intégrée

### Q: Puis-je activer l'authentification 2FA ?
**R:** Pas encore implémenté. Roadmap :
- Phase 2: Email verification
- Phase 3: 2FA (TOTP)

### Q: Comment gérer les rôles utilisateurs ?
**R:** Actuellement, système basique :
```sql
-- Via Prisma Studio ou SQL
UPDATE "User" SET role = 'admin' WHERE email = 'user@example.com';
```

## Performance

### Q: L'application est lente, que faire ?
**R:** Optimisations :
1. Vérifier la connexion DB (latence)
2. Ajouter des index Prisma si besoin
3. Activer le caching
4. Build en mode production : `npm run build && npm start`

### Q: Combien de comptes l'app peut gérer ?
**R:** Testé avec succès jusqu'à :
- 100,000+ comptes
- Pagination efficace
- Index sur champs critiques

### Q: La pagination est-elle optimisée ?
**R:** Oui :
- Cursor-based pagination (efficace)
- Skip/Take avec index
- Pas de COUNT(*) à chaque requête

## Développement

### Q: Comment ajouter un nouveau champ ?
**R:**
```bash
# 1. Modifier schema.prisma
model AccountRecord {
  nouveauChamp String
}

# 2. Push vers DB
npx prisma db push

# 3. Mettre à jour le formulaire
# Éditer src/components/AccountForm.tsx

# 4. Mettre à jour l'API
# Éditer src/app/api/accounts/route.ts
```

### Q: Comment débugger les requêtes Prisma ?
**R:**
```env
# Ajouter dans .env
DATABASE_URL="...?schema=public&connection_limit=5&pool_timeout=2"
DEBUG="prisma:query"

# Ou dans le code
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
})
```

### Q: Puis-je utiliser une autre base de données ?
**R:** Oui, Prisma supporte :
- PostgreSQL (recommandé)
- MySQL
- SQLite (dev only)
- MongoDB (via Prisma)
- SQL Server

Modifier le provider dans schema.prisma

### Q: Comment ajouter des tests ?
**R:**
```bash
# Installer Jest
npm install -D jest @testing-library/react @testing-library/jest-dom

# Créer jest.config.js
# Ajouter tests dans __tests__/

# Lancer
npm test
```

## Déploiement

### Q: Où déployer l'application ?
**R:** Options recommandées :
1. **Vercel** (le plus simple)
   - Gratuit pour petits projets
   - Auto-deploy depuis GitHub
   - Serverless

2. **AWS / DigitalOcean**
   - Plus de contrôle
   - Nécessite configuration serveur

3. **Railway / Render**
   - Alternative simple
   - Bon rapport qualité/prix

### Q: Comment déployer sur Vercel ?
**R:**
```bash
# 1. Installer Vercel CLI
npm i -g vercel

# 2. Login
vercel login

# 3. Deploy
vercel

# 4. Configurer les variables d'environnement
# Dans le dashboard Vercel
```

### Q: Puis-je utiliser une DB gratuite ?
**R:** Oui :
- **Neon** : PostgreSQL gratuit (recommandé)
- **Supabase** : PostgreSQL + Auth
- **PlanetScale** : MySQL serverless
- **Railway** : 500h gratuites/mois

### Q: Comment migrer les données en production ?
**R:**
```bash
# 1. Exporter depuis dev
pg_dump afg_bank_db > backup.sql

# 2. Importer en prod
psql $DATABASE_URL < backup.sql

# Ou via Prisma
npx prisma db seed
```

## Erreurs Courantes

### Q: "Module not found" après npm install
**R:**
```bash
# Nettoyer et réinstaller
rm -rf node_modules package-lock.json
npm install
npx prisma generate
```

### Q: "Port 3000 already in use"
**R:**
```bash
# Trouver et tuer le processus
lsof -ti:3000 | xargs kill -9

# Ou changer de port
npm run dev -- -p 3001
```

### Q: "Prisma Client did not initialize yet"
**R:**
```bash
# Régénérer le client
npx prisma generate

# Si ça persiste, vérifier NODE_ENV
echo $NODE_ENV
```

### Q: "Invalid credentials" malgré bon mot de passe
**R:** Vérifications :
1. Email exact (respect de la casse)
2. Pas d'espaces avant/après
3. Vérifier dans la DB : `SELECT * FROM "User" WHERE email = '...'`
4. Re-hasher le mot de passe si nécessaire

### Q: Erreur CORS en développement
**R:**
```javascript
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
        ],
      },
    ]
  },
}
```

## Maintenance

### Q: Comment faire les backups ?
**R:**
```bash
# Backup automatique quotidien
# Créer un cron job
0 2 * * * pg_dump afg_bank_db > /backups/afg_$(date +\%Y\%m\%d).sql

# Backup manuel
pg_dump afg_bank_db > backup_$(date +%Y%m%d).sql
```

### Q: Comment monitorer l'application ?
**R:** Outils recommandés :
- **Sentry** : Error tracking
- **Vercel Analytics** : Performance
- **UptimeRobot** : Monitoring uptime
- **LogRocket** : Session replay

### Q: Fréquence de mise à jour des dépendances ?
**R:**
```bash
# Checker les updates
npm outdated

# Mettre à jour (prudence)
npm update

# Ou sélectivement
npm install package@latest
```

## Support

### Q: Où trouver de l'aide ?
**R:**
1. Documentation : README.md, ARCHITECTURE.md
2. Issues GitHub
3. Email : support@afgbank.com
4. Slack communauté (à venir)

### Q: Comment signaler un bug ?
**R:** Créer une issue GitHub avec :
- Description claire
- Étapes de reproduction
- Screenshots si possible
- Version Node/npm
- Logs d'erreur

### Q: Puis-je contribuer au projet ?
**R:** Absolument ! Voir CONTRIBUTING.md
- Fork le repo
- Créer une branche
- Faire vos modifications
- Soumettre une Pull Request

---

**Cette FAQ est régulièrement mise à jour. Pour plus d'infos : docs@afgbank.com**
