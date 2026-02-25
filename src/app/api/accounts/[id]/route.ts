import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const userRole = (session.user as any).role
    const userName = session.user.name || session.user.email

    const { id } = params
    const body = await request.json()

    // Vérifier que le compte existe
    const existingAccount = await prisma.accountRecord.findUnique({
      where: { id },
    })

    if (!existingAccount) {
      return NextResponse.json(
        { error: 'Compte non trouvé' },
        { status: 404 }
      )
    }

    // Vérification des permissions de modification
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { viewableUserIds: true, reseauxAgence: true },
    })

    if (!currentUser) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      )
    }

    // Vérifier si l'utilisateur a le droit de modifier ce compte
    let canEdit = false

    if (userRole === 'admin') {
      canEdit = true
    } else if (userRole === 'superuser') {
      // Superuser : peut modifier les comptes de ses réseaux + ceux des users qui lui sont assignés
      const ownReseaux: string[] = currentUser.reseauxAgence
        ? JSON.parse(currentUser.reseauxAgence)
        : []
      const viewableIds: string[] = currentUser.viewableUserIds
        ? JSON.parse(currentUser.viewableUserIds)
        : []

      // Compte dans les réseaux du superuser lui-même
      if (ownReseaux.length > 0 && existingAccount.reseauAgence && ownReseaux.includes(existingAccount.reseauAgence)) {
        canEdit = true
      }

      // Compte créé par un user assigné
      if (!canEdit && existingAccount.createdBy && viewableIds.includes(existingAccount.createdBy)) {
        canEdit = true
      }

      // Compte dans les réseaux d'un user assigné
      if (!canEdit && viewableIds.length > 0 && existingAccount.reseauAgence) {
        const assignedUsers = await prisma.user.findMany({
          where: { id: { in: viewableIds } },
          select: { reseauxAgence: true },
        })
        const allAssignedReseaux = assignedUsers.flatMap((u) =>
          u.reseauxAgence ? JSON.parse(u.reseauxAgence) : []
        )
        if (allAssignedReseaux.includes(existingAccount.reseauAgence)) {
          canEdit = true
        }
      }
    } else {
      // Utilisateur normal : peut modifier si le compte appartient à ses réseaux d'agence
      const reseaux: string[] = currentUser.reseauxAgence
        ? JSON.parse(currentUser.reseauxAgence)
        : []

      if (reseaux.length > 0 && existingAccount.reseauAgence && reseaux.includes(existingAccount.reseauAgence)) {
        canEdit = true
      }
    }

    if (!canEdit) {
      return NextResponse.json(
        { error: 'Vous n\'avez pas les permissions pour modifier ce compte' },
        { status: 403 }
      )
    }

    // Mettre à jour le compte
    const updatedAccount = await prisma.accountRecord.update({
      where: { id },
      data: {
        codeSuccursale: body.codeSuccursale,
        numeroCompte: body.numeroCompte,
        numeroClient: body.numeroClient,
        nomDuCompte: body.nomDuCompte,
        dateOuverture: body.dateOuverture ? new Date(body.dateOuverture) : undefined,
        classeDeCompte: body.classeDeCompte,
        customerType: body.customerType,
        rm: body.rm,
        checkerName: body.checkerName,
        dateDeTraitement: body.dateDeTraitement ? new Date(body.dateDeTraitement) : undefined,
        anomalies: body.anomalies,
        anomaliesIdentifiees: body.anomaliesIdentifiees,
        statut: body.statut,
        deadline: body.deadline ? new Date(body.deadline) : null,
        dateDeCorrection: body.dateDeCorrection ? new Date(body.dateDeCorrection) : null,
        reseauAgence: body.reseauAgence,
        autresObservations: body.autresObservations,
      },
    })

    // Enregistrer l'action dans les logs
    await prisma.actionLog.create({
      data: {
        userId,
        userName: userName || undefined,
        action: 'UPDATE',
        entityType: 'Account',
        entityId: updatedAccount.id,
        entityName: `Compte ${updatedAccount.numeroCompte} - ${updatedAccount.nomDuCompte}`,
        details: JSON.stringify({
          accountNumber: updatedAccount.numeroCompte,
          accountName: updatedAccount.nomDuCompte,
          statut: updatedAccount.statut,
        }),
      },
    })

    return NextResponse.json({ account: updatedAccount })
  } catch (error) {
    console.error('Erreur PUT /api/accounts/[id]:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du compte' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const userRole = (session.user as any).role
    const userName = session.user.name || session.user.email

    // Seuls les admins peuvent supprimer des comptes
    if (userRole !== 'admin') {
      return NextResponse.json(
        { error: 'Seuls les admins peuvent supprimer des comptes' },
        { status: 403 }
      )
    }

    const { id } = params

    // Vérifier que le compte existe
    const existingAccount = await prisma.accountRecord.findUnique({
      where: { id },
    })

    if (!existingAccount) {
      return NextResponse.json(
        { error: 'Compte non trouvé' },
        { status: 404 }
      )
    }

    // Supprimer le compte
    await prisma.accountRecord.delete({
      where: { id },
    })

    // Enregistrer l'action dans les logs
    await prisma.actionLog.create({
      data: {
        userId,
        userName: userName || undefined,
        action: 'DELETE',
        entityType: 'Account',
        entityId: id,
        entityName: `Compte ${existingAccount.numeroCompte} - ${existingAccount.nomDuCompte}`,
        details: JSON.stringify({
          accountNumber: existingAccount.numeroCompte,
          accountName: existingAccount.nomDuCompte,
        }),
      },
    })

    return NextResponse.json({ message: 'Compte supprimé avec succès' })
  } catch (error) {
    console.error('Erreur DELETE /api/accounts/[id]:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du compte' },
      { status: 500 }
    )
  }
}
