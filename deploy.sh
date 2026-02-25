#!/bin/bash

# 🚀 Script de Déploiement AFG Bank
# Ce script automatise le déploiement de l'application

set -e  # Arrêter en cas d'erreur

echo "🏦 AFG Bank - Déploiement automatisé"
echo "======================================"
echo ""

# Couleurs pour le terminal
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Fonction pour afficher les messages
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

# Vérifier Node.js
print_info "Vérification de Node.js..."
if ! command -v node &> /dev/null; then
    print_error "Node.js n'est pas installé"
    exit 1
fi
NODE_VERSION=$(node -v)
print_success "Node.js $NODE_VERSION détecté"

# Vérifier npm
print_info "Vérification de npm..."
if ! command -v npm &> /dev/null; then
    print_error "npm n'est pas installé"
    exit 1
fi
NPM_VERSION=$(npm -v)
print_success "npm $NPM_VERSION détecté"

# Vérifier PostgreSQL
print_info "Vérification de PostgreSQL..."
if ! command -v psql &> /dev/null; then
    print_warning "PostgreSQL CLI non détecté (vous pouvez utiliser Docker)"
else
    print_success "PostgreSQL détecté"
fi

# Installation des dépendances
print_info "Installation des dépendances..."
npm install
print_success "Dépendances installées"

# Vérifier le fichier .env
if [ ! -f .env ]; then
    print_warning "Fichier .env non trouvé"
    print_info "Création du fichier .env depuis .env.example..."
    cp .env.example .env
    print_warning "⚠ IMPORTANT: Modifiez le fichier .env avec vos configurations"
    exit 1
fi
print_success "Fichier .env trouvé"

# Générer le client Prisma
print_info "Génération du client Prisma..."
npx prisma generate
print_success "Client Prisma généré"

# Créer/Mettre à jour la base de données
print_info "Configuration de la base de données..."
read -p "Voulez-vous créer/mettre à jour la base de données? (o/N) " -n 1 -r
echo
if [[ $REPLY =~ ^[Oo]$ ]]; then
    npx prisma db push
    print_success "Base de données configurée"
    
    # Seed
    read -p "Voulez-vous ajouter des données de test? (o/N) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Oo]$ ]]; then
        npm run seed
        print_success "Données de test ajoutées"
        print_info "Identifiants de test: admin@afgbank.com / admin123"
    fi
fi

# Build de l'application
print_info "Build de l'application..."
npm run build
print_success "Application buildée"

# Afficher les prochaines étapes
echo ""
echo "======================================"
echo -e "${GREEN}✨ Déploiement terminé avec succès!${NC}"
echo "======================================"
echo ""
print_info "Prochaines étapes:"
echo ""
echo "1. Vérifiez votre fichier .env"
echo "2. Lancez l'application:"
echo "   - Mode développement: npm run dev"
echo "   - Mode production: npm start"
echo ""
echo "3. Accédez à l'application:"
echo "   - http://localhost:3000"
echo ""

# Option pour démarrer immédiatement
read -p "Voulez-vous lancer l'application maintenant? (o/N) " -n 1 -r
echo
if [[ $REPLY =~ ^[Oo]$ ]]; then
    print_info "Démarrage de l'application en mode développement..."
    npm run dev
fi
