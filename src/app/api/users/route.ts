import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcrypt'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    // Seuls les admins peuvent voir la liste des utilisateurs (pas les superusers)
    if ((session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    const users = await prisma.user.findMany({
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
      orderBy: {
        createdAt: 'desc',
      },
    })

    // Parser viewableUserIds et reseauxAgence de string JSON vers array
    const usersWithParsedIds = users.map((user) => ({
      ...user,
      viewableUserIds: user.viewableUserIds
        ? JSON.parse(user.viewableUserIds)
        : [],
      reseauxAgence: user.reseauxAgence
        ? JSON.parse(user.reseauxAgence)
        : [],
    }))

    return NextResponse.json({ users: usersWithParsedIds })
  } catch (error) {
    console.error('Erreur GET /api/users:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des utilisateurs' },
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

    // Seuls les admins peuvent créer des utilisateurs (pas les superusers)
    if ((session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    const body = await request.json()
    const { email, password, name, role, reseauxAgence } = body

    // Validation
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email et mot de passe requis' },
        { status: 400 }
      )
    }

    // Vérifier si l'email existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'Cet email est déjà utilisé' },
        { status: 400 }
      )
    }

    // Hash du mot de passe
    const hashedPassword = await bcrypt.hash(password, 10)

    // Créer l'utilisateur
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name || null,
        role: role || 'user',
        viewableUserIds: null,
        reseauxAgence: reseauxAgence && reseauxAgence.length > 0 ? JSON.stringify(reseauxAgence) : null,
      },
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

    return NextResponse.json(
      {
        user: {
          ...user,
          viewableUserIds: user.viewableUserIds
            ? JSON.parse(user.viewableUserIds)
            : [],
          reseauxAgence: user.reseauxAgence
            ? JSON.parse(user.reseauxAgence)
            : [],
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Erreur POST /api/users:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'utilisateur' },
      { status: 500 }
    )
  }
}
