import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const userRole = (session.user as any).role

    // Récupérer l'utilisateur actuel pour obtenir ses viewableUserIds
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { viewableUserIds: true },
    })

    if (!currentUser) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      )
    }

    // Filtrage des logs en fonction du rôle
    let where: any = {}

    if (userRole === 'admin' || userRole === 'superuser') {
      // Si admin/superuser a des viewableUserIds, filtrer par ces IDs + lui-même
      if (currentUser.viewableUserIds) {
        const viewableIds = JSON.parse(currentUser.viewableUserIds)
        where.userId = {
          in: [userId, ...viewableIds],
        }
      }
      // Sinon, l'admin/superuser voit tous les logs (pas de filtre)
    } else {
      // Les users normaux ne voient que leurs propres logs
      where.userId = userId
    }

    // Récupérer les logs avec pagination
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const skip = (page - 1) * limit

    const [logs, total] = await Promise.all([
      prisma.actionLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip,
      }),
      prisma.actionLog.count({ where }),
    ])

    return NextResponse.json({
      logs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Erreur GET /api/action-logs:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des logs' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const userName = session.user.name || session.user.email

    const body = await request.json()
    const { action, entityType, entityId, entityName, details } = body

    // Validation
    if (!action || !entityType) {
      return NextResponse.json(
        { error: 'Action et entityType sont requis' },
        { status: 400 }
      )
    }

    // Créer le log
    const log = await prisma.actionLog.create({
      data: {
        userId,
        userName: userName || undefined,
        action,
        entityType,
        entityId: entityId || undefined,
        entityName: entityName || undefined,
        details: details ? JSON.stringify(details) : undefined,
      },
    })

    return NextResponse.json({ log }, { status: 201 })
  } catch (error) {
    console.error('Erreur POST /api/action-logs:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création du log' },
      { status: 500 }
    )
  }
}
