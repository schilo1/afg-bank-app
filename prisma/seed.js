const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcrypt')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Début du seeding...')

  // Créer un utilisateur admin de test
  const hashedPassword = await bcrypt.hash('admin123', 10)
  
  const user = await prisma.user.upsert({
    where: { email: 'admin@afgbank.com' },
    update: {},
    create: {
      email: 'admin@afgbank.com',
      password: hashedPassword,
      name: 'Administrateur AFG',
      role: 'admin',
    },
  })

  console.log('✅ Utilisateur créé:', user.email)

  // Créer quelques comptes de test
  const testAccounts = [
    {
      codeSuccursale: 'ABJ-001',
      numeroCompte: 'CI025810001234567890',
      numeroClient: 'CLI-2024-001',
      nomDuCompte: 'KOUAME KOUASSI JEAN',
      dateOuverture: new Date('2024-01-15'),
      classeDeCompte: 'Compte Courant',
      customerType: 'Particulier',
      rm: 'TRAORE Aminata',
      checkerName: 'DIALLO Mohamed',
      dateDeTraitement: new Date('2024-02-01'),
      statut: 'Validé',
      reseauAgence: 'Plateau',
      createdBy: user.id,
    },
    {
      codeSuccursale: 'ABJ-002',
      numeroCompte: 'CI025810009876543210',
      numeroClient: 'CLI-2024-002',
      nomDuCompte: 'ENTREPRISE IVOIRE SA',
      dateOuverture: new Date('2024-01-20'),
      classeDeCompte: 'Compte Entreprise',
      customerType: 'Entreprise',
      rm: 'KONE Ibrahim',
      checkerName: 'BAMBA Fatou',
      dateDeTraitement: new Date('2024-02-05'),
      anomalies: 'Documents manquants',
      anomaliesIdentifiees: 'Attestation fiscale non fournie',
      statut: 'En cours',
      deadline: new Date('2024-03-15'),
      reseauAgence: 'Cocody',
      autresObservations: 'Suivi rapproché nécessaire',
      createdBy: user.id,
    },
    {
      codeSuccursale: 'ABJ-001',
      numeroCompte: 'CI025810005555555555',
      numeroClient: 'CLI-2024-003',
      nomDuCompte: 'YAO SYLVIE MARIE',
      dateOuverture: new Date('2024-02-01'),
      classeDeCompte: 'Compte Épargne',
      customerType: 'Particulier',
      rm: 'TOURE Seydou',
      checkerName: 'COULIBALY Mariam',
      dateDeTraitement: new Date('2024-02-08'),
      statut: 'En attente',
      reseauAgence: 'Marcory',
      createdBy: user.id,
    },
  ]

  for (const account of testAccounts) {
    const created = await prisma.accountRecord.create({
      data: account,
    })
    console.log('✅ Compte créé:', created.numeroCompte)
  }

  console.log('🎉 Seeding terminé avec succès!')
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
