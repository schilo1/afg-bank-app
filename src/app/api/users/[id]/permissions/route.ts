import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    // Seuls les admins peuvent modifier les permissions
    if ((session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    const { id } = params
    const body = await request.json()
    const { viewableUserIds, reseauxAgence } = body

    // Validation viewableUserIds
    if (viewableUserIds !== undefined && !Array.isArray(viewableUserIds)) {
      return NextResponse.json(
        { error: 'viewableUserIds doit être un tableau' },
        { status: 400 }
      )
    }

    // Validation reseauxAgence
    if (reseauxAgence !== undefined && !Array.isArray(reseauxAgence)) {
      return NextResponse.json(
        { error: 'reseauxAgence doit être un tableau' },
        { status: 400 }
      )
    }

    // Vérifier que l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { id },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      )
    }

    // Construire les données de mise à jour
    const updateData: any = {}
    if (viewableUserIds !== undefined) {
      updateData.viewableUserIds = viewableUserIds.length > 0 ? JSON.stringify(viewableUserIds) : null
    }
    if (reseauxAgence !== undefined) {
      updateData.reseauxAgence = reseauxAgence.length > 0 ? JSON.stringify(reseauxAgence) : null
    }

    // Mettre à jour les permissions
    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        viewableUserIds: true,
        reseauxAgence: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({
      user: {
        ...updatedUser,
        viewableUserIds: updatedUser.viewableUserIds
          ? JSON.parse(updatedUser.viewableUserIds)
          : [],
        reseauxAgence: updatedUser.reseauxAgence
          ? JSON.parse(updatedUser.reseauxAgence)
          : [],
      },
    })
  } catch (error) {
    console.error('Erreur PATCH /api/users/[id]/permissions:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour des permissions' },
      { status: 500 }
    )
  }
}
