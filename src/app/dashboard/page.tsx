"use client";

import { useEffect, useState, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Plus, Search, Filter, Download, Upload, Eye, FileText, User } from "lucide-react";
import Navbar from "@/components/Navbar";
import AccountForm from "@/components/AccountForm";
import AccountDetailsModal from "@/components/AccountDetailsModal";
import ExportModal from "@/components/ExportModal";
import ImportModal from "@/components/ImportModal";
import { AccountRecord, AccountRecordFormData } from "@/types";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface ViewableUser {
  id: string;
  name: string | null;
  email: string;
  reseauxAgence: string[];
}

interface GroupedByUser {
  userId: string;
  userName: string;
  isCurrentUser: boolean;
  accounts: AccountRecord[];
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [accounts, setAccounts] = useState<AccountRecord[]>([]);
  const [viewableUsers, setViewableUsers] = useState<ViewableUser[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<AccountRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const userRole = (session?.user as any)?.role;
  const currentUserId = (session?.user as any)?.id;
  const currentUserName = session?.user?.name || session?.user?.email || "Moi";
  const currentUserReseaux: string[] = (session?.user as any)?.reseauxAgence || [];

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      fetchAccounts();
    }
  }, [status, searchTerm, statusFilter, currentPage]);

  const fetchAccounts = async () => {
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: "50",
        ...(searchTerm && { search: searchTerm }),
        ...(statusFilter && { statut: statusFilter }),
      });

      const response = await fetch(`/api/accounts?${params}`);
      const data = await response.json();

      setAccounts(data.accounts || []);
      if (data.viewableUsers) {
        setViewableUsers(data.viewableUsers);
      }
      setTotalPages(data.pagination.pages);
    } catch (error) {
      console.error("Erreur lors du chargement des comptes:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Grouper les comptes par utilisateur (pour superuser)
  const groupedByUser = useMemo((): GroupedByUser[] => {
    if (userRole !== "superuser") return [];

    const groups = new Map<string, GroupedByUser>();

    // Section du superuser lui-même en premier
    groups.set(currentUserId, {
      userId: currentUserId,
      userName: currentUserName,
      isCurrentUser: true,
      accounts: [],
    });

    // Sections pour chaque utilisateur assigné
    viewableUsers.forEach((user) => {
      groups.set(user.id, {
        userId: user.id,
        userName: user.name || user.email,
        isCurrentUser: false,
        accounts: [],
      });
    });

    // Affecter chaque compte à son utilisateur
    accounts.forEach((account) => {
      let assigned = false;

      // Priorité 1 : comptes créés directement par un user assigné
      if (
        account.createdBy &&
        account.createdBy !== currentUserId &&
        groups.has(account.createdBy)
      ) {
        groups.get(account.createdBy)!.accounts.push(account);
        assigned = true;
      }

      if (!assigned) {
        // Priorité 2 : comptes dont le réseau correspond à un user assigné
        for (const vUser of viewableUsers) {
          if (
            account.reseauAgence &&
            vUser.reseauxAgence.includes(account.reseauAgence)
          ) {
            groups.get(vUser.id)!.accounts.push(account);
            assigned = true;
            break;
          }
        }
      }

      if (!assigned) {
        // Priorité 3 : tout le reste va au superuser
        groups.get(currentUserId)!.accounts.push(account);
      }
    });

    // Ne retourner que les sections avec des comptes
    return Array.from(groups.values()).filter((g) => g.accounts.length > 0);
  }, [accounts, viewableUsers, currentUserId, currentUserName, userRole, currentUserReseaux]);

  const isSuperuserGrouped = userRole === "superuser" && groupedByUser.length > 0;

  const handleCreateAccount = async (formData: AccountRecordFormData) => {
    const response = await fetch("/api/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    if (!response.ok) {
      throw new Error("Erreur lors de la création");
    }

    fetchAccounts();
  };

  const handleViewDetails = (account: AccountRecord) => {
    setSelectedAccount(account);
    setIsDetailsOpen(true);
  };

  const handleCloseDetails = () => {
    setIsDetailsOpen(false);
    setSelectedAccount(null);
  };

  const getStatutColor = (statut: string) => {
    const colors: Record<string, string> = {
      "Non traité":   "bg-gray-100 text-gray-700 border-gray-300",
      "Absent":       "bg-orange-100 text-orange-800 border-orange-200",
      "En Cours":     "bg-blue-100 text-blue-800 border-blue-200",
      "Conforme":     "bg-afg-green/20 text-afg-green border-afg-green/30",
      "Non Conforme": "bg-red-100 text-red-800 border-red-200",
      "Cloturée":     "bg-purple-100 text-purple-800 border-purple-200",
    };
    return colors[statut] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  const renderAccountTable = (accountsList: AccountRecord[]) => {
    // Grouper par mois/année d'ouverture
    const monthGroups = new Map<string, { label: string; sortKey: string; accounts: AccountRecord[] }>();
    accountsList.forEach((account) => {
      const date = new Date(account.dateOuverture);
      const sortKey = format(date, "yyyy-MM");
      const label = format(date, "MMMM yyyy", { locale: fr });
      if (!monthGroups.has(sortKey)) {
        monthGroups.set(sortKey, { label, sortKey, accounts: [] });
      }
      monthGroups.get(sortKey)!.accounts.push(account);
    });
    const sortedGroups = Array.from(monthGroups.values()).sort((a, b) =>
      a.sortKey.localeCompare(b.sortKey)
    );
    const hasMonths = sortedGroups.length > 1;

    return (
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">N°</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">N° Compte</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">N° Client</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom du Compte</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Réseau</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date Ouverture</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedGroups.map((group) => (
              <>
                {hasMonths && (
                  <tr key={`month-${group.sortKey}`}>
                    <td
                      colSpan={8}
                      className="px-6 py-2 bg-afg-navy/5 border-y border-afg-navy/10 text-xs font-semibold text-afg-navy capitalize tracking-wider"
                    >
                      {group.label} — {group.accounts.length} compte(s)
                    </td>
                  </tr>
                )}
                {group.accounts.map((account, index) => (
                  <motion.tr
                    key={account.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.02 }}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{account.numero}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{account.numeroCompte}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{account.numeroClient}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{account.nomDuCompte}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{account.reseauAgence || "—"}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getStatutColor(account.statut)}`}>
                        {account.statut}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {format(new Date(account.dateOuverture), "dd MMM yyyy", { locale: fr })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button
                        onClick={() => handleViewDetails(account)}
                        className="text-afg-navy hover:text-afg-green transition-colors p-2 rounded-lg hover:bg-gray-100"
                        title="Voir détails"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  if (status === "loading" || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-afg-navy"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-afg-navy mb-2">
                Gestion des Comptes
              </h1>
              <p className="text-gray-600">
                {accounts.length} compte(s) enregistré(s)
              </p>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsFormOpen(true)}
              className="btn-primary flex items-center gap-2 whitespace-nowrap"
            >
              <Plus className="w-5 h-5" />
              Nouveau Compte
            </motion.button>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="card p-6 mb-6"
        >
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Rechercher par numéro de compte, client, nom..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-afg-green focus:border-transparent"
              />
            </div>

            <div className="flex gap-4">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="pl-10 pr-8 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-afg-green focus:border-transparent appearance-none bg-white"
                >
                  <option value="">Tous les statuts</option>
                  <option value="Non traité">Non traité</option>
                  <option value="Absent">Absent</option>
                  <option value="En Cours">En Cours</option>
                  <option value="Conforme">Conforme</option>
                  <option value="Non Conforme">Non Conforme</option>
                  <option value="Cloturée">Cloturée</option>
                </select>
              </div>

              <button
                onClick={() => setIsImportOpen(true)}
                className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <Upload className="w-5 h-5" />
                <span className="hidden sm:inline">Import</span>
              </button>

              <button
                onClick={() => setIsExportOpen(true)}
                className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <Download className="w-5 h-5" />
                <span className="hidden sm:inline">Export</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Content */}
        {isLoading ? (
          <div className="card p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-afg-navy mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement des données...</p>
          </div>
        ) : accounts.length === 0 ? (
          <div className="card p-12 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucun compte trouvé
            </h3>
            <p className="text-gray-600 mb-6">
              Commencez par créer un nouveau compte ou importer un fichier
            </p>
            <button
              onClick={() => setIsFormOpen(true)}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Créer un compte
            </button>
          </div>
        ) : isSuperuserGrouped ? (
          /* ===== VUE SUPERUSER : groupé par utilisateur ===== */
          <div className="space-y-8">
            {groupedByUser.map((group, groupIndex) => (
              <motion.div
                key={group.userId}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.4, delay: groupIndex * 0.1 }}
                className="card overflow-hidden"
              >
                {/* En-tête utilisateur */}
                <div
                  className={`px-6 py-5 border-b border-gray-200 flex items-center gap-4 ${
                    group.isCurrentUser
                      ? "bg-gradient-to-r from-afg-navy to-[#000842]"
                      : "bg-gradient-to-r from-slate-600 to-slate-800"
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                      group.isCurrentUser
                        ? "bg-afg-green/30 border-2 border-afg-green/50"
                        : "bg-white/20 border-2 border-white/30"
                    }`}
                  >
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-bold text-white truncate">
                        {group.userName}
                      </h3>
                      {group.isCurrentUser && (
                        <span className="px-2 py-0.5 text-xs font-semibold bg-afg-green/30 text-afg-green border border-afg-green/40 rounded-full">
                          Vous
                        </span>
                      )}
                    </div>
                    <p className="text-white/60 text-sm mt-0.5">
                      {group.accounts.length} compte(s)
                    </p>
                  </div>
                </div>

                {renderAccountTable(group.accounts)}
              </motion.div>
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="card px-6 py-4 flex items-center justify-between">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Précédent
                </button>
                <span className="text-sm text-gray-700">
                  Page {currentPage} sur {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Suivant
                </button>
              </div>
            )}
          </div>
        ) : (
          /* ===== VUE STANDARD : tableau simple ===== */
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="card overflow-hidden"
          >
            {renderAccountTable(accounts)}

            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Précédent
                </button>
                <span className="text-sm text-gray-700">
                  Page {currentPage} sur {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Suivant
                </button>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Modal Form */}
      <AccountForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleCreateAccount}
        userReseaux={(session?.user as any)?.reseauxAgence || []}
      />

      {/* Modal Details */}
      <AccountDetailsModal
        isOpen={isDetailsOpen}
        onClose={handleCloseDetails}
        onUpdate={fetchAccounts}
        account={selectedAccount}
      />

      {/* Modal Export */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
      />

      {/* Modal Import */}
      <ImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onSuccess={fetchAccounts}
      />
    </div>
  );
}
