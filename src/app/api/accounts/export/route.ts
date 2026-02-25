import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import * as XLSX from 'xlsx'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const userRole = (session.user as any).role

    // Récupérer l'utilisateur avec ses permissions
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { viewableUserIds: true, role: true, reseauxAgence: true },
    })

    if (!currentUser) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 },
      )
    }

    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: 'Les dates de début et de fin sont requises' },
        { status: 400 },
      )
    }

    const dateFilter = {
      gte: new Date(startDate),
      lte: new Date(endDate + 'T23:59:59.999Z'),
    }

    const where: any = {}
    const andConditions: any[] = [{ dateOuverture: dateFilter }]

    if (userRole === 'admin') {
      // L'admin voit tous les comptes
    } else if (userRole === 'superuser') {
      const superuserReseaux = currentUser.reseauxAgence
        ? JSON.parse(currentUser.reseauxAgence)
        : []
      const viewableIds = currentUser.viewableUserIds
        ? JSON.parse(currentUser.viewableUserIds)
        : []

      let viewableUsersReseaux: string[] = []
      if (viewableIds.length > 0) {
        const viewableUsers = await prisma.user.findMany({
          where: { id: { in: viewableIds } },
          select: { id: true, reseauxAgence: true },
        })
        viewableUsersReseaux = viewableUsers.flatMap((u) =>
          u.reseauxAgence ? JSON.parse(u.reseauxAgence) : []
        )
      }

      const allReseaux = [...new Set([...superuserReseaux, ...viewableUsersReseaux])]
      const orConditions: any[] = []
      if (allReseaux.length > 0) orConditions.push({ reseauAgence: { in: allReseaux } })
      orConditions.push({ createdBy: { in: [userId, ...viewableIds] } })
      andConditions.push({ OR: orConditions })

      if (superuserReseaux.length === 0 && viewableIds.length === 0) {
        where.id = '___no_results___'
      }
    } else {
      const reseaux = currentUser.reseauxAgence
        ? JSON.parse(currentUser.reseauxAgence)
        : []
      if (reseaux.length > 0) {
        where.reseauAgence = { in: reseaux }
      } else {
        where.id = '___no_results___'
      }
    }

    if (andConditions.length > 0) {
      where.AND = andConditions
    }

    // Récupérer les comptes
    const accounts = await prisma.accountRecord.findMany({
      where,
      orderBy: { dateOuverture: 'asc' },
    })

    // Préparer les données pour Excel
    const data = accounts.map((account) => ({
      'N°': account.numero,
      'Code Succursale': account.codeSuccursale,
      'Numéro de Compte': account.numeroCompte,
      'Numéro Client': account.numeroClient,
      'Nom du Compte': account.nomDuCompte,
      "Date d'Ouverture": new Date(account.dateOuverture).toLocaleDateString('fr-FR'),
      'Classe de Compte': account.classeDeCompte,
      'Type de Client': account.customerType,
      'Réseau Agence': account.reseauAgence,
      'RM': account.rm,
      'Checker Name': account.checkerName,
      'Date de Traitement': new Date(account.dateDeTraitement).toLocaleDateString('fr-FR'),
      'Statut': account.statut,
      'Anomalies': account.anomalies || '',
      'Anomalies Identifiées': account.anomaliesIdentifiees || '',
      'Deadline': account.deadline ? new Date(account.deadline).toLocaleDateString('fr-FR') : '',
      'Date de Correction': account.dateDeCorrection ? new Date(account.dateDeCorrection).toLocaleDateString('fr-FR') : '',
      'Autres Observations': account.autresObservations || '',
      'Date de Création': new Date(account.createdAt).toLocaleDateString('fr-FR'),
    }))

    // Créer le workbook et la worksheet
    const worksheet = XLSX.utils.json_to_sheet(data)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Comptes')

    // Ajuster la largeur des colonnes
    const maxWidth = 50
    const colWidths = Object.keys(data[0] || {}).map((key) => ({
      wch: Math.min(
        Math.max(
          key.length,
          ...data.map((row) => String(row[key as keyof typeof row]).length),
        ),
        maxWidth,
      ),
    }))
    worksheet['!cols'] = colWidths

    // Générer le buffer
    const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })

    // Retourner le fichier
    return new NextResponse(excelBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="comptes_${startDate}_${endDate}.xlsx"`,
      },
    })
  } catch (error) {
    console.error('Erreur export accounts:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
