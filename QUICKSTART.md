# 🚀 Guide de Démarrage Rapide - AFG Bank

## Installation Express (5 minutes)

### 1. Installer les dépendances
```bash
npm install
```

### 2. Configurer la base de données
Créez un fichier `.env` à la racine :

```env
DATABASE_URL="postgresql://user:password@localhost:5432/afg_bank_db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="votre-secret-aleatoire-de-32-caracteres"
```

### 3. Initialiser la base de données
```bash
# Créer les tables
npx prisma db push

# Ajouter des données de test
npm run seed
```

### 4. Lancer l'application
```bash
npm run dev
```

### 5. Se connecter
Ouvrez http://localhost:3000 et connectez-vous avec :
- **Email** : admin@afgbank.com
- **Mot de passe** : admin123

## ✅ Checklist de vérification

- [ ] Node.js 18+ installé
- [ ] PostgreSQL en cours d'exécution
- [ ] Fichier .env configuré
- [ ] Base de données créée
- [ ] `npm install` exécuté
- [ ] `npx prisma db push` exécuté
- [ ] Application lancée avec `npm run dev`

## 🔍 Résolution de problèmes

### Erreur de connexion à la base de données
- Vérifiez que PostgreSQL est lancé
- Vérifiez l'URL de connexion dans `.env`
- Testez la connexion : `psql -U user -d afg_bank_db`

### Erreur "Module not found"
```bash
npm install
npx prisma generate
```

### Port 3000 déjà utilisé
```bash
# Changer le port
npm run dev -- -p 3001
```

## 📚 Prochaines étapes

1. **Créer un compte** : Cliquez sur "Nouveau Compte" dans le dashboard
2. **Explorer l'API** : Visitez `/api/accounts` pour tester les endpoints
3. **Personnaliser** : Modifiez les couleurs et textes selon vos besoins
4. **Déployer** : Suivez le guide de déploiement dans README.md

## 💼 Utilisation

### Créer un compte bancaire
1. Cliquez sur "Nouveau Compte"
2. Remplissez les informations obligatoires (marquées *)
3. Cliquez sur "Enregistrer"

### Rechercher un compte
1. Utilisez la barre de recherche en haut
2. Tapez le numéro de compte, client ou nom
3. Utilisez les filtres par statut si nécessaire

### Exporter les données
1. Cliquez sur le bouton "Export"
2. Choisissez le format (CSV ou Excel)
3. Le fichier se télécharge automatiquement

## 🎨 Personnalisation

### Changer les couleurs
Modifiez `tailwind.config.js` :
```javascript
colors: {
  'afg-navy': '#001051',
  'afg-green': '#00AD00',
  'afg-red': '#E20000',
}
```

### Ajouter des champs
1. Modifiez `prisma/schema.prisma`
2. Exécutez `npx prisma db push`
3. Ajoutez les champs dans le formulaire

## 📞 Support

- Documentation complète : README.md
- API Reference : `/api/docs` (à venir)
- Issues : Créez un ticket GitHub

---

**Bon développement ! 🚀**
