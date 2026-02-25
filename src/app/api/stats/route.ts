import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const userRole = (session.user as any).role

    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { viewableUserIds: true, reseauxAgence: true },
    })
    if (!currentUser) {
      return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 })
    }

    // ─── Construire le filtre d'accès (même logique que accounts/route.ts) ───
    const where: any = {}
    const andConditions: any[] = []
    let viewableUsersData: Array<{ id: string; name: string | null; email: string; reseauxAgence: string | null }> = []

    if (userRole === 'admin') {
      // admin voit tout
    } else if (userRole === 'superuser') {
      const superuserReseaux = currentUser.reseauxAgence ? JSON.parse(currentUser.reseauxAgence) : []
      const viewableIds = currentUser.viewableUserIds ? JSON.parse(currentUser.viewableUserIds) : []

      if (viewableIds.length > 0) {
        viewableUsersData = await prisma.user.findMany({
          where: { id: { in: viewableIds } },
          select: { id: true, name: true, email: true, reseauxAgence: true },
        })
      }

      const allViewableReseaux = viewableUsersData.flatMap((u) =>
        u.reseauxAgence ? JSON.parse(u.reseauxAgence) : []
      )
      const allReseaux = [...new Set([...superuserReseaux, ...allViewableReseaux])]
      const viewableUserIdsList = viewableUsersData.map((u) => u.id)

      const orConditions: any[] = []
      if (allReseaux.length > 0) orConditions.push({ reseauAgence: { in: allReseaux } })
      orConditions.push({ createdBy: { in: [userId, ...viewableUserIdsList] } })
      andConditions.push({ OR: orConditions })

      if (superuserReseaux.length === 0 && viewableIds.length === 0) {
        where.id = '___no_results___'
      }
    } else {
      const reseaux = currentUser.reseauxAgence ? JSON.parse(currentUser.reseauxAgence) : []
      if (reseaux.length > 0) {
        where.reseauAgence = { in: reseaux }
      } else {
        where.id = '___no_results___'
      }
    }

    if (andConditions.length > 0) where.AND = andConditions

    // ─── Récupérer tous les comptes accessibles ───
    const accounts = await prisma.accountRecord.findMany({
      where,
      select: {
        id: true,
        statut: true,
        reseauAgence: true,
        dateOuverture: true,
        createdBy: true,
        createdAt: true,
        nomDuCompte: true,
      },
    })

    // ─── Récupérer les logs d'import ───
    const importLogs = await prisma.actionLog.findMany({
      where: { action: 'IMPORT' },
      select: { userName: true, createdAt: true, entityName: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    })

    // ─── Noms des créateurs ───
    const creatorIds = [...new Set(accounts.map((a) => a.createdBy).filter(Boolean))] as string[]
    const creators =
      creatorIds.length > 0
        ? await prisma.user.findMany({
            where: { id: { in: creatorIds } },
            select: { id: true, name: true, email: true },
          })
        : []
    const creatorsMap = new Map(creators.map((c) => [c.id, c.name || c.email]))

    // Récupérer tous les users avec leurs réseaux (pour attribution RGA → personne)
    const allUsers = await prisma.user.findMany({
      where: { role: { not: 'admin' } },
      select: { id: true, name: true, email: true, reseauxAgence: true },
    })
    const reseauToUser = new Map<string, { id: string; name: string }>()
    allUsers.forEach((u) => {
      const reseaux = u.reseauxAgence ? JSON.parse(u.reseauxAgence) : []
      const displayName = u.name || u.email
      reseaux.forEach((r: string) => reseauToUser.set(r, { id: u.id, name: displayName }))
    })

    // ─── Calculs statistiques ───

    // 1. Par statut
    const byStatusMap: Record<string, number> = {}
    accounts.forEach((a) => {
      byStatusMap[a.statut] = (byStatusMap[a.statut] || 0) + 1
    })
    const byStatus = Object.entries(byStatusMap).map(([name, value]) => ({ name, value }))

    // 2. Par réseau d'agence
    const byReseauMap: Record<string, number> = {}
    accounts.forEach((a) => {
      const r = a.reseauAgence || 'Non assigné'
      byReseauMap[r] = (byReseauMap[r] || 0) + 1
    })
    const byReseau = Object.entries(byReseauMap)
      .map(([reseau, count]) => ({ reseau, count }))
      .sort((a, b) => b.count - a.count)

    // 3. Par mois d'ouverture
    const byMonthMap: Record<string, { label: string; count: number }> = {}
    accounts.forEach((a) => {
      const d = new Date(a.dateOuverture)
      const key = format(d, 'yyyy-MM')
      const label = format(d, 'MMM yy', { locale: fr })
      if (!byMonthMap[key]) byMonthMap[key] = { label, count: 0 }
      byMonthMap[key].count++
    })
    const byMonth = Object.entries(byMonthMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => v)

    // 4. Par utilisateur (créateur)
    const byUserMap: Record<string, number> = {}
    accounts.forEach((a) => {
      const name = a.createdBy ? (creatorsMap.get(a.createdBy) || 'Inconnu') : 'Inconnu'
      byUserMap[name] = (byUserMap[name] || 0) + 1
    })
    const byUser = Object.entries(byUserMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)

    const STATUTS = ['Non traité', 'Absent', 'En Cours', 'Conforme', 'Non Conforme', 'Cloturée']

    // 5. Réseau × Statut (stacked bar)
    const reseauByStatusMap: Record<string, Record<string, number>> = {}
    accounts.forEach((a) => {
      const r = a.reseauAgence || 'Non assigné'
      if (!reseauByStatusMap[r]) reseauByStatusMap[r] = {}
      reseauByStatusMap[r][a.statut] = (reseauByStatusMap[r][a.statut] || 0) + 1
    })
    const reseauByStatus = Object.entries(reseauByStatusMap).map(([reseau, statuts]) => ({
      reseau,
      ...STATUTS.reduce((acc, s) => ({ ...acc, [s]: statuts[s] || 0 }), {}),
    }))

    // 6. Par personne × RGA × Statut
    const userStatMap: Record<string, { name: string; reseaux: Set<string>; statuts: Record<string, number> }> = {}

    accounts.forEach((a) => {
      const reseau = a.reseauAgence || ''
      const owner = reseau ? reseauToUser.get(reseau) : null
      const userKey = owner ? owner.id : (a.createdBy || 'unknown')
      const userName = owner ? owner.name : (a.createdBy ? (creatorsMap.get(a.createdBy) || 'Inconnu') : 'Inconnu')

      if (!userStatMap[userKey]) {
        userStatMap[userKey] = { name: userName, reseaux: new Set(), statuts: {} }
      }
      if (reseau) userStatMap[userKey].reseaux.add(reseau)
      userStatMap[userKey].statuts[a.statut] = (userStatMap[userKey].statuts[a.statut] || 0) + 1
    })

    const byUserAndStatus = Object.values(userStatMap)
      .map(({ name, reseaux, statuts }) => ({
        name,
        reseaux: [...reseaux].sort().join(' · ') || 'Aucun',
        ...STATUTS.reduce((acc, s) => ({ ...acc, [s]: statuts[s] || 0 }), {} as Record<string, number>),
        total: Object.values(statuts).reduce((a, b) => a + b, 0),
      }))
      .sort((a, b) => b.total - a.total)

    // 7. Imports par personne
    const importsByPersonMap: Record<string, number> = {}
    importLogs.forEach((log) => {
      const p = log.userName || 'Inconnu'
      importsByPersonMap[p] = (importsByPersonMap[p] || 0) + 1
    })
    const importsByPerson = Object.entries(importsByPersonMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)

    // 7. Imports par date
    const importsByDateMap: Record<string, number> = {}
    importLogs.forEach((log) => {
      const key = format(new Date(log.createdAt), 'dd/MM/yy')
      importsByDateMap[key] = (importsByDateMap[key] || 0) + 1
    })
    const importsByDate = Object.entries(importsByDateMap)
      .map(([date, count]) => ({ date, count }))
      .slice(0, 20)

    // 8. Scatter : distribution des comptes par mois × réseau
    const allReseaux = [...new Set(accounts.map((a) => a.reseauAgence || 'Non assigné'))]
    const scatterByMonth: Record<string, Record<string, number>> = {}
    accounts.forEach((a) => {
      const key = format(new Date(a.dateOuverture), 'yyyy-MM')
      const r = a.reseauAgence || 'Non assigné'
      if (!scatterByMonth[key]) scatterByMonth[key] = {}
      scatterByMonth[key][r] = (scatterByMonth[key][r] || 0) + 1
    })
    const monthKeys = Object.keys(scatterByMonth).sort()
    const scatterData = allReseaux.map((reseau, rIdx) => ({
      reseau,
      points: monthKeys.map((mk, mIdx) => ({
        x: mIdx,
        y: rIdx,
        z: scatterByMonth[mk]?.[reseau] || 0,
        month: format(new Date(mk + '-01'), 'MMM yy', { locale: fr }),
      })).filter((p) => p.z > 0),
    }))

    // 9. Résumé
    const summary = {
      totalAccounts: accounts.length,
      conformes: accounts.filter((a) => a.statut === 'Conforme').length,
      nonTraites: accounts.filter((a) => a.statut === 'Non traité').length,
      nonConformes: accounts.filter((a) => a.statut === 'Non Conforme').length,
      enCours: accounts.filter((a) => a.statut === 'En Cours').length,
      totalImports: importLogs.length,
      reseauxActifs: byReseau.length,
    }

    // 10. Derniers imports (tableau)
    const recentImports = importLogs.slice(0, 10).map((log) => ({
      date: format(new Date(log.createdAt), 'dd/MM/yyyy HH:mm'),
      person: log.userName || 'Inconnu',
      detail: log.entityName || '',
    }))

    return NextResponse.json({
      summary,
      byStatus,
      byReseau,
      byMonth,
      byUser,
      reseauByStatus,
      byUserAndStatus,
      importsByPerson,
      importsByDate,
      scatterData,
      scatterMonthLabels: monthKeys.map((mk) =>
        format(new Date(mk + '-01'), 'MMM yy', { locale: fr })
      ),
      recentImports,
    })
  } catch (error) {
    console.error('Erreur GET stats:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
