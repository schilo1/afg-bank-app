"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
  ScatterChart, Scatter, ZAxis,
} from "recharts";
import Navbar from "@/components/Navbar";
import { TrendingUp, CheckCircle, AlertCircle, Clock, Download, Users, BarChart2 } from "lucide-react";
import { format } from "date-fns";

// ─── Palette de couleurs ───────────────────────────────────────────────────────
const STATUS_COLORS: Record<string, string> = {
  "Non traité":   "#9CA3AF",
  "Absent":       "#F97316",
  "En Cours":     "#3B82F6",
  "Conforme":     "#00A86B",
  "Non Conforme": "#EF4444",
  "Cloturée":     "#A855F7",
};
const CHART_PALETTE = [
  "#003087", "#00A86B", "#F97316", "#3B82F6",
  "#A855F7", "#EF4444", "#EAB308", "#06B6D4",
  "#EC4899", "#10B981",
];

// ─── Types ─────────────────────────────────────────────────────────────────────
interface StatsData {
  summary: {
    totalAccounts: number;
    conformes: number;
    nonTraites: number;
    nonConformes: number;
    enCours: number;
    totalImports: number;
    reseauxActifs: number;
  };
  byStatus: { name: string; value: number }[];
  byReseau: { reseau: string; count: number }[];
  byMonth: { label: string; count: number }[];
  byUser: { name: string; count: number }[];
  reseauByStatus: Record<string, any>[];
  byUserAndStatus: ({ name: string; reseaux: string; total: number } & Record<string, number>)[];
  importsByPerson: { name: string; count: number }[];
  importsByDate: { date: string; count: number }[];
  scatterData: { reseau: string; points: { x: number; y: number; z: number; month: string }[] }[];
  scatterMonthLabels: string[];
  recentImports: { date: string; person: string; detail: string }[];
}

// ─── Tooltip personnalisé ──────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm">
        {label && <p className="font-semibold text-gray-700 mb-1">{label}</p>}
        {payload.map((entry: any, i: number) => (
          <p key={i} style={{ color: entry.color || entry.fill }}>
            {entry.name} : <span className="font-bold">{entry.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// ─── Carte KPI ─────────────────────────────────────────────────────────────────
const KpiCard = ({
  label, value, sub, icon: Icon, color,
}: {
  label: string; value: number | string; sub?: string;
  icon: React.ElementType; color: string;
}) => (
  <motion.div
    initial={{ y: 20, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-5"
  >
    <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
      <Icon className="w-7 h-7 text-white" />
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm font-medium text-gray-600">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  </motion.div>
);

// ─── Wrapper carte graphique ───────────────────────────────────────────────────
const ChartCard = ({
  title, children, delay = 0,
}: {
  title: string; children: React.ReactNode; delay?: number;
}) => (
  <motion.div
    initial={{ y: 20, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ delay }}
    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
  >
    <h3 className="text-base font-semibold text-afg-navy mb-5">{title}</h3>
    {children}
  </motion.div>
);

// ─── Label camembert ───────────────────────────────────────────────────────────
const PieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }: any) => {
  if (percent < 0.05) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight="bold">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

// ─── Page principale ──────────────────────────────────────────────────────────
export default function StatisticsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/signin");
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") fetchStats();
  }, [status]);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/stats");
      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || "Erreur lors du chargement des statistiques");
      } else {
        setStats(data);
      }
    } catch (e) {
      console.error(e);
      setError("Erreur lors du chargement des statistiques");
    } finally {
      setIsLoading(false);
    }
  };

  if (status === "loading" || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-afg-navy" />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-afg-navy" />
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <p className="text-red-500 font-medium">{error || "Impossible de charger les statistiques."}</p>
        </div>
      </div>
    );
  }

  const { summary, byStatus, byReseau, byMonth, byUser, reseauByStatus,
    byUserAndStatus, importsByPerson, importsByDate, scatterData, scatterMonthLabels, recentImports } = stats;

  const STATUTS = ["Non traité", "Absent", "En Cours", "Conforme", "Non Conforme", "Cloturée"];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* ── Titre ── */}
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <h1 className="text-3xl font-bold text-afg-navy">Statistiques</h1>
          <p className="text-gray-500 mt-1">Vue d'ensemble des données des comptes</p>
        </motion.div>

        {/* ── KPI Cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard label="Total comptes" value={summary.totalAccounts}
            icon={BarChart2} color="bg-afg-navy" />
          <KpiCard label="Conformes" value={summary.conformes}
            sub={`${summary.totalAccounts ? Math.round(summary.conformes / summary.totalAccounts * 100) : 0}% du total`}
            icon={CheckCircle} color="bg-afg-green" />
          <KpiCard label="Non traités" value={summary.nonTraites}
            icon={Clock} color="bg-gray-400" />
          <KpiCard label="Non conformes" value={summary.nonConformes}
            icon={AlertCircle} color="bg-red-500" />
          <KpiCard label="En cours" value={summary.enCours}
            icon={TrendingUp} color="bg-blue-500" />
          <KpiCard label="Imports total" value={summary.totalImports}
            icon={Download} color="bg-orange-500" />
          <KpiCard label="Réseaux actifs" value={summary.reseauxActifs}
            icon={Users} color="bg-purple-500" />
        </div>

        {/* ── Ligne 1 : Camembert + Barres réseau ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Camembert statuts */}
          <ChartCard title="Répartition par statut" delay={0.1}>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={byStatus}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={110}
                  dataKey="value"
                  labelLine={false}
                  label={PieLabel}
                >
                  {byStatus.map((entry, i) => (
                    <Cell key={i} fill={STATUS_COLORS[entry.name] || CHART_PALETTE[i % CHART_PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(value) => (
                    <span className="text-xs text-gray-600">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Bar chart réseaux */}
          <ChartCard title="Comptes par réseau d'agence" delay={0.15}>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={byReseau} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="reseau" width={90} tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Comptes" radius={[0, 4, 4, 0]}>
                  {byReseau.map((_, i) => (
                    <Cell key={i} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* ── Ligne 2 : Évolution par mois + Stacked réseau×statut ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Barres par mois d'ouverture */}
          <ChartCard title="Comptes par mois d'ouverture" delay={0.2}>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={byMonth} margin={{ bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Comptes" fill="#003087" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Stacked bar réseau × statut */}
          <ChartCard title="Statuts par réseau d'agence" delay={0.25}>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={reseauByStatus} margin={{ bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="reseau" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={(v) => <span className="text-xs">{v}</span>} />
                {STATUTS.map((s) => (
                  <Bar key={s} dataKey={s} stackId="a" fill={STATUS_COLORS[s] || "#9CA3AF"} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* ── Ligne 3 : Comptes par utilisateur + Imports par personne ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Bar chart utilisateurs */}
          <ChartCard title="Comptes par utilisateur" delay={0.3}>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={byUser} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Comptes" radius={[0, 4, 4, 0]}>
                  {byUser.map((_, i) => (
                    <Cell key={i} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Bar chart imports par personne */}
          <ChartCard title="Importations par personne" delay={0.35}>
            {importsByPerson.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={importsByPerson} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" name="Imports" fill="#F97316" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
                Aucune donnée d'import
              </div>
            )}
          </ChartCard>
        </div>

        {/* ── Ligne 4 : Imports par date ── */}
        {importsByDate.length > 0 && (
          <ChartCard title="Nombre d'imports par date" delay={0.4}>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={importsByDate} margin={{ bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" height={45} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Imports" fill="#A855F7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {/* ── Comptes par personne × RGA × Statut ── */}
        {byUserAndStatus.length > 0 && (
          <ChartCard title="Comptes par personne — réseaux d'agence (RGA) et statuts" delay={0.42}>
            <p className="text-xs text-gray-400 mb-4">
              Chaque barre représente une personne. Les couleurs indiquent la répartition des statuts de ses comptes.
            </p>
            <ResponsiveContainer width="100%" height={Math.max(320, byUserAndStatus.length * 52)}>
              <BarChart
                data={byUserAndStatus}
                layout="vertical"
                margin={{ left: 16, right: 30, top: 4, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={130}
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => v}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    const row = byUserAndStatus.find((u) => u.name === label);
                    return (
                      <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-4 text-sm min-w-[200px]">
                        <p className="font-bold text-afg-navy mb-1">{label}</p>
                        {row && (
                          <p className="text-xs text-gray-400 mb-2">
                            RGA : {row.reseaux}
                          </p>
                        )}
                        {payload.map((entry: any, i: number) => (
                          entry.value > 0 && (
                            <div key={i} className="flex items-center justify-between gap-4">
                              <span className="flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: entry.fill }} />
                                <span className="text-gray-600">{entry.name}</span>
                              </span>
                              <span className="font-semibold">{entry.value}</span>
                            </div>
                          )
                        ))}
                        {row && (
                          <p className="text-xs text-gray-500 mt-2 pt-2 border-t border-gray-100">
                            Total : <span className="font-bold">{row.total}</span>
                          </p>
                        )}
                      </div>
                    );
                  }}
                />
                <Legend formatter={(v) => <span className="text-xs">{v}</span>} />
                {STATUTS.map((s) => (
                  <Bar key={s} dataKey={s} stackId="a" fill={STATUS_COLORS[s] || "#9CA3AF"} radius={s === "Cloturée" ? [0, 4, 4, 0] : undefined} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {/* ── Ligne 5 : Scatter ── */}
        {scatterData.some((s) => s.points.length > 0) && (
          <ChartCard title="Distribution temporelle des comptes par réseau (scatter)" delay={0.45}>
            <p className="text-xs text-gray-400 mb-4">
              Axe X = mois d'ouverture · Axe Y = réseau · Taille = nombre de comptes
            </p>
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart margin={{ left: 20, right: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  dataKey="x"
                  name="Mois"
                  domain={[0, Math.max(scatterMonthLabels.length - 1, 1)]}
                  tickCount={Math.min(scatterMonthLabels.length, 10)}
                  tickFormatter={(v) => scatterMonthLabels[v] || ""}
                  tick={{ fontSize: 10 }}
                  angle={-30}
                  textAnchor="end"
                  height={50}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  name="Réseau"
                  domain={[-0.5, scatterData.length - 0.5]}
                  tickCount={scatterData.length}
                  tickFormatter={(v) => scatterData[Math.round(v)]?.reseau?.slice(0, 12) || ""}
                  tick={{ fontSize: 10 }}
                  width={100}
                />
                <ZAxis type="number" dataKey="z" range={[30, 400]} name="Comptes" />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload[0]) {
                      const d = payload[0].payload;
                      const reseau = scatterData[Math.round(d.y)]?.reseau || "";
                      return (
                        <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-xs">
                          <p className="font-semibold">{reseau}</p>
                          <p>Mois : {scatterMonthLabels[d.x] || ""}</p>
                          <p>Comptes : <span className="font-bold">{d.z}</span></p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend formatter={(v) => <span className="text-xs">{v}</span>} />
                {scatterData.map((serie, i) => (
                  <Scatter
                    key={serie.reseau}
                    name={serie.reseau}
                    data={serie.points}
                    fill={CHART_PALETTE[i % CHART_PALETTE.length]}
                    opacity={0.8}
                  />
                ))}
              </ScatterChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {/* ── Derniers imports (tableau) ── */}
        {recentImports.length > 0 && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-base font-semibold text-afg-navy">Dernières importations</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Personne</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Détail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentImports.map((imp, i) => (
                    <tr key={i} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3 text-sm text-gray-600 whitespace-nowrap">{imp.date}</td>
                      <td className="px-6 py-3 text-sm font-medium text-gray-900">{imp.person}</td>
                      <td className="px-6 py-3 text-sm text-gray-500">{imp.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
}
