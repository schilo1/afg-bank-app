import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const userRole = (session.user as any).role;

    // Récupérer l'utilisateur avec ses permissions
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { viewableUserIds: true, role: true, reseauxAgence: true },
    });

    if (!currentUser) {
      return NextResponse.json(
        { error: "Utilisateur non trouvé" },
        { status: 404 },
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const statut = searchParams.get("statut") || "";

    const where: any = {};
    const andConditions: any[] = [];
    let viewableUsersData: Array<{ id: string; name: string | null; email: string; reseauxAgence: string | null }> = [];

    if (userRole === "admin") {
      // L'admin voit tous les comptes sans restriction
    } else if (userRole === "superuser") {
      // Superuser : voit ses propres comptes + tous les comptes des users qui lui sont assignés
      const superuserReseaux = currentUser.reseauxAgence
        ? JSON.parse(currentUser.reseauxAgence)
        : [];
      const viewableIds = currentUser.viewableUserIds
        ? JSON.parse(currentUser.viewableUserIds)
        : [];

      // Récupérer les users assignés avec leurs réseaux
      if (viewableIds.length > 0) {
        viewableUsersData = await prisma.user.findMany({
          where: { id: { in: viewableIds } },
          select: { id: true, name: true, email: true, reseauxAgence: true },
        });
      }

      // Tous les réseaux à inclure (superuser + users assignés)
      const allViewableReseaux = viewableUsersData.flatMap((u) =>
        u.reseauxAgence ? JSON.parse(u.reseauxAgence) : []
      );
      const allReseaux = [...new Set([...superuserReseaux, ...allViewableReseaux])];
      const viewableUserIdsList = viewableUsersData.map((u) => u.id);

      const orConditions: any[] = [];
      if (allReseaux.length > 0) {
        orConditions.push({ reseauAgence: { in: allReseaux } });
      }
      // Inclure aussi les comptes créés directement par le superuser ou les users assignés
      orConditions.push({ createdBy: { in: [userId, ...viewableUserIdsList] } });

      if (orConditions.length > 0) {
        andConditions.push({ OR: orConditions });
      }

      // Si aucune donnée à afficher
      if (superuserReseaux.length === 0 && viewableIds.length === 0) {
        where.id = "___no_results___";
      }
    } else {
      // Utilisateur normal : voit uniquement les comptes de ses réseaux d'agence
      const reseaux = currentUser.reseauxAgence
        ? JSON.parse(currentUser.reseauxAgence)
        : [];

      if (reseaux.length > 0) {
        where.reseauAgence = { in: reseaux };
      } else {
        // Pas de réseau assigné = aucun compte visible
        where.id = "___no_results___";
      }
    }

    if (search) {
      andConditions.push({
        OR: [
          { numeroCompte: { contains: search } },
          { numeroClient: { contains: search } },
          { nomDuCompte: { contains: search } },
        ],
      });
    }

    if (statut) {
      where.statut = statut;
    }

    if (andConditions.length > 0) {
      where.AND = andConditions;
    }

    const [accounts, total] = await Promise.all([
      prisma.accountRecord.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.accountRecord.count({ where }),
    ]);

    // Récupérer les infos des créateurs pour tous les comptes
    const creatorIds = [
      ...new Set(accounts.map((acc) => acc.createdBy).filter(Boolean)),
    ] as string[];
    const creators =
      creatorIds.length > 0
        ? await prisma.user.findMany({
            where: { id: { in: creatorIds } },
            select: { id: true, name: true, email: true },
          })
        : [];

    // Créer un map pour un accès rapide
    const creatorsMap = new Map(creators.map((c) => [c.id, c]));

    // Enrichir les comptes avec les infos du créateur
    const enrichedAccounts = accounts.map((account) => ({
      ...account,
      creator: account.createdBy
        ? creatorsMap.get(account.createdBy) || null
        : null,
    }));

    return NextResponse.json({
      accounts: enrichedAccounts,
      viewableUsers: viewableUsersData.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        reseauxAgence: u.reseauxAgence ? JSON.parse(u.reseauxAgence) : [],
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Erreur GET accounts:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const data = await request.json();

    const userId = (session.user as any).id
    const userName = session.user.name || session.user.email

    // Vérifier que l'utilisateur peut traiter ce réseau d'agence
    const currentUserForPost = await prisma.user.findUnique({
      where: { id: userId },
      select: { reseauxAgence: true },
    })

    if (currentUserForPost?.reseauxAgence) {
      const reseaux = JSON.parse(currentUserForPost.reseauxAgence)
      if (reseaux.length > 0 && !reseaux.includes(data.reseauAgence)) {
        return NextResponse.json(
          { error: "Vous n'êtes pas autorisé à créer un compte pour ce réseau d'agence" },
          { status: 403 },
        )
      }
    }

    const account = await prisma.accountRecord.create({
      data: {
        codeSuccursale: data.codeSuccursale,
        numeroCompte: data.numeroCompte,
        numeroClient: data.numeroClient,
        nomDuCompte: data.nomDuCompte,
        dateOuverture: new Date(data.dateOuverture),
        classeDeCompte: data.classeDeCompte,
        customerType: data.customerType,
        rm: data.rm,
        checkerName: data.checkerName,
        dateDeTraitement: new Date(data.dateDeTraitement),
        anomalies: data.anomalies || null,
        anomaliesIdentifiees: data.anomaliesIdentifiees || null,
        statut: data.statut,
        deadline: data.deadline ? new Date(data.deadline) : null,
        dateDeCorrection: data.dateDeCorrection
          ? new Date(data.dateDeCorrection)
          : null,
        reseauAgence: data.reseauAgence,
        autresObservations: data.autresObservations || null,
        createdBy: userId,
      },
    });

    // Enregistrer l'action dans les logs
    await prisma.actionLog.create({
      data: {
        userId,
        userName: userName || undefined,
        action: 'CREATE',
        entityType: 'Account',
        entityId: account.id,
        entityName: `Compte ${account.numeroCompte} - ${account.nomDuCompte}`,
        details: JSON.stringify({
          accountNumber: account.numeroCompte,
          accountName: account.nomDuCompte,
          statut: account.statut,
        }),
      },
    });

    return NextResponse.json(account, { status: 201 });
  } catch (error) {
    console.error("Erreur POST account:", error);
    return NextResponse.json(
      { error: "Erreur lors de la création du compte" },
      { status: 500 },
    );
  }
}
