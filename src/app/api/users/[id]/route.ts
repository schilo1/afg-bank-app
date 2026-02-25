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

    if ((session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    const { id } = params
    const body = await request.json()
    const { role } = body

    if (!role || !['user', 'superuser', 'admin'].includes(role)) {
      return NextResponse.json(
        { error: 'Rôle invalide' },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({ where: { id } })

    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      )
    }

    // Empêcher un admin de changer son propre rôle
    if (id === (session.user as any).id) {
      return NextResponse.json(
        { error: 'Vous ne pouvez pas changer votre propre rôle' },
        { status: 400 }
      )
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { role },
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
    console.error('Erreur PATCH /api/users/[id]:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour' },
      { status: 500 }
    )
  }
}
