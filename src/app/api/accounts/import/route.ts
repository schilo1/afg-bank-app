import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import * as XLSX from 'xlsx'

// Mapping des noms de colonnes du fichier vers les champs de la base
const COLUMN_MAP: Record<string, string> = {
  'N°': 'numero',
  'Code succursale': 'codeSuccursale',
  'CODE SUCCURSALE': 'codeSuccursale',
  'Numéro de compte': 'numeroCompte',
  'NUMERO DE COMPTE': 'numeroCompte',
  'Numéro client': 'numeroClient',
  'NUMERO CLIENT': 'numeroClient',
  'Nom du compte': 'nomDuCompte',
  'NOM DU COMPTE': 'nomDuCompte',
  "Date d'ouverture": 'dateOuverture',
  "DATE D'OUVERTURE": 'dateOuverture',
  'Classe de compte': 'classeDeCompte',
  'CLASSE DE COMPTE': 'classeDeCompte',
  'CUSTOMER_TYPE': 'customerType',
  'Customer_Type': 'customerType',
  'Type de Client': 'customerType',
  'RM': 'rm',
  'CHECKER_NAME': 'checkerName',
  'Checker_Name': 'checkerName',
  'Checker Name': 'checkerName',
  'Date de traitement': 'dateDeTraitement',
  'DATE DE TRAITEMENT': 'dateDeTraitement',
  'ANOMALIES': 'anomalies',
  'Anomalies': 'anomalies',
  'ANOMALIES IDENTIFIEES': 'anomaliesIdentifiees',
  'Anomalies Identifiées': 'anomaliesIdentifiees',
  'Anomalies identifiées': 'anomaliesIdentifiees',
  'STATUT': 'statut',
  'Statut': 'statut',
  'DEADLINE': 'deadline',
  'Deadline': 'deadline',
  'DATE DE CORRECTION': 'dateDeCorrection',
  'Date de correction': 'dateDeCorrection',
  "RESEAU D'AGENCE": 'reseauAgence',
  "Réseau d'Agence": 'reseauAgence',
  "RESEAU D'AGENCE": 'reseauAgence',
  "Réseau d'agence": 'reseauAgence',
  'AUTRES OBSERVATIONS': 'autresObservations',
  'Autres Observations': 'autresObservations',
  'Autres observations': 'autresObservations',
}

function normalizeColumnName(col: string): string {
  const trimmed = col.trim()
  // Chercher dans le mapping exact
  if (COLUMN_MAP[trimmed]) return COLUMN_MAP[trimmed]
  // Chercher en majuscules
  const upper = trimmed.toUpperCase()
  for (const [key, value] of Object.entries(COLUMN_MAP)) {
    if (key.toUpperCase() === upper) return value
  }
  return trimmed
}

function parseExcelDate(value: any): Date | null {
  if (!value) return null
  // Si c'est un nombre Excel (serial date)
  if (typeof value === 'number') {
    const date = XLSX.SSF.parse_date_code(value)
    if (date) {
      return new Date(date.y, date.m - 1, date.d)
    }
  }
  // Si c'est une string
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return null
    const parsed = new Date(trimmed)
    if (!isNaN(parsed.getTime())) return parsed
    // Essayer le format DD/MM/YYYY
    const parts = trimmed.split(/[/\-.]/)
    if (parts.length === 3) {
      const day = parseInt(parts[0])
      const month = parseInt(parts[1]) - 1
      const year = parseInt(parts[2])
      const d = new Date(year < 100 ? year + 2000 : year, month, day)
      if (!isNaN(d.getTime())) return d
    }
  }
  if (value instanceof Date) return value
  return null
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const userName = session.user.name || session.user.email

    // Vérifier les réseaux d'agence de l'utilisateur
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { reseauxAgence: true },
    })

    const userReseaux = currentUser?.reseauxAgence
      ? JSON.parse(currentUser.reseauxAgence)
      : []

    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'Aucun fichier fourni' }, { status: 400 })
    }

    // Lire le fichier
    const buffer = await file.arrayBuffer()
    const workbook = XLSX.read(buffer, { type: 'array', cellDates: true })
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]
    const rawData = XLSX.utils.sheet_to_json(worksheet, { defval: '' })

    if (!rawData || rawData.length === 0) {
      return NextResponse.json({ error: 'Le fichier est vide' }, { status: 400 })
    }

    // Mapper les colonnes
    const results = { created: 0, skipped: 0, errors: [] as string[] }

    for (let i = 0; i < rawData.length; i++) {
      const row = rawData[i] as Record<string, any>
      const rowNum = i + 2 // +2 car ligne 1 = en-têtes, index commence à 0

      try {
        // Normaliser les clés
        const mapped: Record<string, any> = {}
        for (const [key, value] of Object.entries(row)) {
          const normalizedKey = normalizeColumnName(key)
          mapped[normalizedKey] = value
        }

        // Valider les champs requis
        if (!mapped.codeSuccursale || !mapped.numeroCompte || !mapped.numeroClient || !mapped.nomDuCompte) {
          results.errors.push(`Ligne ${rowNum}: Champs obligatoires manquants (Code succursale, N° compte, N° client, Nom du compte)`)
          continue
        }

        // Vérifier les doublons par numéro de compte
        const numeroCompte = String(mapped.numeroCompte).trim()
        const existing = await prisma.accountRecord.findFirst({
          where: { numeroCompte },
          select: { id: true },
        })
        if (existing) {
          results.skipped++
          continue
        }

        // Parser les dates
        const dateOuverture = parseExcelDate(mapped.dateOuverture)
        const dateDeTraitement = parseExcelDate(mapped.dateDeTraitement)

        if (!dateOuverture) {
          results.errors.push(`Ligne ${rowNum}: Date d'ouverture invalide`)
          continue
        }
        if (!dateDeTraitement) {
          results.errors.push(`Ligne ${rowNum}: Date de traitement invalide`)
          continue
        }

        const reseauAgence = String(mapped.reseauAgence || '').trim()

        // Vérifier le réseau d'agence de l'utilisateur
        if (userReseaux.length > 0 && reseauAgence && !userReseaux.includes(reseauAgence)) {
          results.errors.push(`Ligne ${rowNum}: Réseau d'agence "${reseauAgence}" non autorisé pour votre profil`)
          continue
        }

        const deadline = parseExcelDate(mapped.deadline)
        const dateDeCorrection = parseExcelDate(mapped.dateDeCorrection)

        await prisma.accountRecord.create({
          data: {
            codeSuccursale: String(mapped.codeSuccursale).trim(),
            numeroCompte,
            numeroClient: String(mapped.numeroClient).trim(),
            nomDuCompte: String(mapped.nomDuCompte).trim(),
            dateOuverture,
            classeDeCompte: String(mapped.classeDeCompte || '').trim(),
            customerType: String(mapped.customerType || '').trim(),
            rm: String(mapped.rm || '').trim(),
            checkerName: String(mapped.checkerName || '').trim(),
            dateDeTraitement,
            anomalies: mapped.anomalies ? String(mapped.anomalies).trim() : null,
            anomaliesIdentifiees: mapped.anomaliesIdentifiees ? String(mapped.anomaliesIdentifiees).trim() : null,
            statut: String(mapped.statut || 'Non traité').trim(),
            deadline: deadline || null,
            dateDeCorrection: dateDeCorrection || null,
            reseauAgence,
            autresObservations: mapped.autresObservations ? String(mapped.autresObservations).trim() : null,
            createdBy: userId,
          },
        })

        results.created++
      } catch (err: any) {
        results.errors.push(`Ligne ${rowNum}: ${err.message || 'Erreur inconnue'}`)
      }
    }

    // Logger l'action d'import
    if (results.created > 0) {
      await prisma.actionLog.create({
        data: {
          userId,
          userName: userName || undefined,
          action: 'IMPORT',
          entityType: 'Account',
          entityName: `${userName} a importé ${results.created} compte(s) depuis ${file.name}`,
          details: JSON.stringify({
            fileName: file.name,
            totalRows: rawData.length,
            created: results.created,
            errors: results.errors.length,
          }),
        },
      })
    }

    return NextResponse.json({
      message: `Import terminé: ${results.created} créé(s), ${results.skipped} doublon(s) ignoré(s)`,
      created: results.created,
      skipped: results.skipped,
      totalRows: rawData.length,
      errors: results.errors,
    })
  } catch (error: any) {
    console.error('Erreur import accounts:', error)
    return NextResponse.json(
      { error: error.message || 'Erreur lors de l\'importation' },
      { status: 500 },
    )
  }
}
