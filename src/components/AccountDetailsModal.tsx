"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import {
  X,
  Calendar,
  User,
  FileText,
  AlertCircle,
  CheckCircle,
  Edit,
  Save,
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface AccountDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdate?: () => void;
  account: {
    id: string;
    numero: number;
    codeSuccursale: string;
    numeroCompte: string;
    numeroClient: string;
    nomDuCompte: string;
    dateOuverture: Date | string;
    classeDeCompte: string;
    customerType: string;
    rm: string;
    checkerName: string;
    dateDeTraitement: Date | string;
    anomalies?: string | null;
    anomaliesIdentifiees?: string | null;
    statut: string;
    deadline?: Date | string | null;
    dateDeCorrection?: Date | string | null;
    reseauAgence: string;
    autresObservations?: string | null;
    createdBy?: string | null;
    createdAt: Date | string;
    updatedAt: Date | string;
  } | null;
}

export default function AccountDetailsModal({
  isOpen,
  onClose,
  onUpdate,
  account,
}: AccountDetailsModalProps) {
  const { data: session, status } = useSession();

  const [isEditMode, setIsEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState(account);

  // Resynchronise formData quand account change
  useEffect(() => {
    setFormData(account);
    setIsEditMode(false);
    setError("");
  }, [account, isOpen]);

  const sessionReady = status === "authenticated";

  const userId = useMemo(() => (session?.user as any)?.id ?? null, [session]);
  const userRole = useMemo(
    () => (session?.user as any)?.role ?? null,
    [session],
  );

  // Early return APRÈS tous les hooks
  if (!account) return null;

  const canEditUI = sessionReady;

  const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return "-";
    const dateObj = typeof date === "string" ? new Date(date) : date;
    return format(dateObj, "dd MMMM yyyy", { locale: fr });
  };

  const formatDateForInput = (date: Date | string | null | undefined) => {
    if (!date) return "";
    const dateObj = typeof date === "string" ? new Date(date) : date;
    return format(dateObj, "yyyy-MM-dd");
  };

  const getStatutColor = (statut: string) => {
    switch (statut) {
      case "Non traité":
        return "bg-gray-100 text-gray-700 border-gray-300";
      case "Absent":
        return "bg-orange-100 text-orange-800 border-orange-300";
      case "En Cours":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "Conforme":
        return "bg-green-100 text-green-800 border-green-300";
      case "Non Conforme":
        return "bg-red-100 text-red-800 border-red-300";
      case "Cloturée":
        return "bg-purple-100 text-purple-800 border-purple-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const handleEdit = () => {
    setFormData(account);
    setIsEditMode(true);
    setError("");
  };

  const handleCancel = () => {
    setIsEditMode(false);
    setFormData(account);
    setError("");
  };

  const handleSubmit = async () => {
    if (!formData) return;

    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch(`/api/accounts/${account.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Erreur lors de la mise à jour");
      }

      setIsEditMode(false);
      if (onUpdate) onUpdate();
      onClose();
    } catch (err: any) {
      setError(err?.message || "Erreur inconnue");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 overflow-y-auto"
          >
            <div className="min-h-full flex items-center justify-center p-4">
              {/* Conteneur principal : flex col pour que le footer reste visible */}
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header - taille fixe */}
                <div className="bg-gradient-to-r from-afg-navy to-[#000842] px-8 py-6 flex justify-between items-center shrink-0">
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      Détails du Compte
                    </h2>
                    <p className="text-white/70 text-sm mt-1">
                      Compte N° {account.numero}
                    </p>
                  </div>

                  <button
                    onClick={onClose}
                    className="text-white/80 hover:text-white hover:bg-white/10 p-2 rounded-lg transition-all"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {/* Content - scrollable, prend l'espace restant */}
                <div className="p-8 overflow-y-auto flex-1 min-h-0">
                  {/* Statut Badge */}
                  <div className="mb-6 flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border ${getStatutColor(
                        account.statut,
                      )}`}
                    >
                      {account.statut === "Conforme" ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : (
                        <AlertCircle className="w-4 h-4" />
                      )}
                      {account.statut}
                    </span>
                  </div>

                  {/* Informations Principales */}
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold text-afg-navy mb-4 flex items-center gap-2">
                      <div className="w-1 h-6 bg-afg-green rounded-full" />
                      Informations Principales
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-6 rounded-xl">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          Code Succursale
                        </p>
                        {isEditMode ? (
                          <input
                            type="text"
                            value={formData?.codeSuccursale || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData!,
                                codeSuccursale: e.target.value,
                              })
                            }
                            className="input-field"
                          />
                        ) : (
                          <p className="text-base font-semibold text-gray-900">
                            {account.codeSuccursale}
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          Numéro de Compte {isEditMode && "(12 chiffres)"}
                        </p>
                        {isEditMode ? (
                          <input
                            type="text"
                            value={formData?.numeroCompte || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData!,
                                numeroCompte: e.target.value,
                              })
                            }
                            className="input-field"
                            pattern="[0-9]{12}"
                            maxLength={12}
                            title="Le numéro de compte doit contenir exactement 12 chiffres"
                          />
                        ) : (
                          <p className="text-base font-semibold text-gray-900">
                            {account.numeroCompte}
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          Numéro Client {isEditMode && "(9 chiffres)"}
                        </p>
                        {isEditMode ? (
                          <input
                            type="text"
                            value={formData?.numeroClient || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData!,
                                numeroClient: e.target.value,
                              })
                            }
                            className="input-field"
                            pattern="[0-9]{9}"
                            maxLength={9}
                            title="Le numéro client doit contenir exactement 9 chiffres"
                          />
                        ) : (
                          <p className="text-base font-semibold text-gray-900">
                            {account.numeroClient}
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          Nom du Compte
                        </p>
                        {isEditMode ? (
                          <input
                            type="text"
                            value={formData?.nomDuCompte || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData!,
                                nomDuCompte: e.target.value,
                              })
                            }
                            className="input-field"
                          />
                        ) : (
                          <p className="text-base font-semibold text-gray-900">
                            {account.nomDuCompte}
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          Date d&apos;Ouverture
                        </p>
                        {isEditMode ? (
                          <input
                            type="date"
                            value={formatDateForInput(formData?.dateOuverture)}
                            onChange={(e) =>
                              setFormData({
                                ...formData!,
                                dateOuverture: e.target.value,
                              })
                            }
                            className="input-field"
                          />
                        ) : (
                          <p className="text-base font-semibold text-gray-900">
                            {formatDate(account.dateOuverture)}
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          Classe de Compte
                        </p>
                        {isEditMode ? (
                          <input
                            type="text"
                            value={formData?.classeDeCompte || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData!,
                                classeDeCompte: e.target.value,
                              })
                            }
                            className="input-field"
                          />
                        ) : (
                          <p className="text-base font-semibold text-gray-900">
                            {account.classeDeCompte}
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          Type de Client
                        </p>
                        {isEditMode ? (
                          <input
                            type="text"
                            value={formData?.customerType || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData!,
                                customerType: e.target.value,
                              })
                            }
                            className="input-field"
                          />
                        ) : (
                          <p className="text-base font-semibold text-gray-900">
                            {account.customerType}
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          Réseau d&apos;Agence
                        </p>
                        {isEditMode ? (
                          <input
                            type="text"
                            value={formData?.reseauAgence || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData!,
                                reseauAgence: e.target.value,
                              })
                            }
                            className="input-field"
                          />
                        ) : (
                          <p className="text-base font-semibold text-gray-900">
                            {account.reseauAgence}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Gestion et Traitement */}
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold text-afg-navy mb-4 flex items-center gap-2">
                      <div className="w-1 h-6 bg-afg-green rounded-full" />
                      Gestion et Traitement
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-6 rounded-xl">
                      <div>
                        <p className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                          <User className="w-4 h-4" />
                          Relationship Manager
                        </p>
                        {isEditMode ? (
                          <input
                            type="text"
                            value={formData?.rm || ""}
                            onChange={(e) =>
                              setFormData({ ...formData!, rm: e.target.value })
                            }
                            className="input-field"
                          />
                        ) : (
                          <p className="text-base font-semibold text-gray-900">
                            {account.rm}
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                          <User className="w-4 h-4" />
                          Checker Name
                        </p>
                        {isEditMode ? (
                          <input
                            type="text"
                            value={formData?.checkerName || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData!,
                                checkerName: e.target.value,
                              })
                            }
                            className="input-field"
                          />
                        ) : (
                          <p className="text-base font-semibold text-gray-900">
                            {account.checkerName}
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          Date de Traitement
                        </p>
                        {isEditMode ? (
                          <input
                            type="date"
                            value={formatDateForInput(
                              formData?.dateDeTraitement,
                            )}
                            onChange={(e) =>
                              setFormData({
                                ...formData!,
                                dateDeTraitement: e.target.value,
                              })
                            }
                            className="input-field"
                          />
                        ) : (
                          <p className="text-base font-semibold text-gray-900">
                            {formatDate(account.dateDeTraitement)}
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="text-sm text-gray-600 mb-1">Statut</p>
                        {isEditMode ? (
                          <select
                            value={formData?.statut || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData!,
                                statut: e.target.value,
                              })
                            }
                            className="input-field"
                          >
                            <option value="Non traité">Non traité</option>
                            <option value="Absent">Absent</option>
                            <option value="En Cours">En Cours</option>
                            <option value="Conforme">Conforme</option>
                            <option value="Non Conforme">Non Conforme</option>
                            <option value="Cloturée">Cloturée</option>
                          </select>
                        ) : (
                          <p className="text-base font-semibold text-gray-900">
                            {account.statut}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Anomalies et Corrections */}
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold text-afg-navy mb-4 flex items-center gap-2">
                      <div className="w-1 h-6 bg-afg-green rounded-full" />
                      Anomalies et Corrections
                    </h3>

                    <div className="space-y-6">
                      <div className="bg-gray-50 p-6 rounded-xl">
                        <p className="text-sm text-gray-600 mb-2 flex items-center gap-1">
                          <FileText className="w-4 h-4" />
                          Anomalies
                        </p>
                        {isEditMode ? (
                          <textarea
                            value={formData?.anomalies || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData!,
                                anomalies: e.target.value,
                              })
                            }
                            className="input-field min-h-[100px]"
                            placeholder="Aucune anomalie signalée"
                          />
                        ) : (
                          <p className="text-base text-gray-900 whitespace-pre-wrap">
                            {account.anomalies || "Aucune anomalie signalée"}
                          </p>
                        )}
                      </div>

                      <div className="bg-gray-50 p-6 rounded-xl">
                        <p className="text-sm text-gray-600 mb-2 flex items-center gap-1">
                          <FileText className="w-4 h-4" />
                          Anomalies Identifiées
                        </p>
                        {isEditMode ? (
                          <textarea
                            value={formData?.anomaliesIdentifiees || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData!,
                                anomaliesIdentifiees: e.target.value,
                              })
                            }
                            className="input-field min-h-[100px]"
                            placeholder="Aucune anomalie identifiée"
                          />
                        ) : (
                          <p className="text-base text-gray-900 whitespace-pre-wrap">
                            {account.anomaliesIdentifiees ||
                              "Aucune anomalie identifiée"}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-6 rounded-xl">
                        <div>
                          <p className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            Deadline
                          </p>
                          {isEditMode ? (
                            <input
                              type="date"
                              value={formatDateForInput(formData?.deadline)}
                              onChange={(e) =>
                                setFormData({
                                  ...formData!,
                                  deadline: e.target.value || null,
                                })
                              }
                              className="input-field"
                            />
                          ) : (
                            <p className="text-base font-semibold text-gray-900">
                              {formatDate(account.deadline)}
                            </p>
                          )}
                        </div>

                        <div>
                          <p className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            Date de Correction
                          </p>
                          {isEditMode ? (
                            <input
                              type="date"
                              value={formatDateForInput(
                                formData?.dateDeCorrection,
                              )}
                              onChange={(e) =>
                                setFormData({
                                  ...formData!,
                                  dateDeCorrection: e.target.value || null,
                                })
                              }
                              className="input-field"
                            />
                          ) : (
                            <p className="text-base font-semibold text-gray-900">
                              {formatDate(account.dateDeCorrection)}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="bg-gray-50 p-6 rounded-xl">
                        <p className="text-sm text-gray-600 mb-2 flex items-center gap-1">
                          <FileText className="w-4 h-4" />
                          Autres Observations
                        </p>
                        {isEditMode ? (
                          <textarea
                            value={formData?.autresObservations || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData!,
                                autresObservations: e.target.value,
                              })
                            }
                            className="input-field min-h-[100px]"
                            placeholder="Aucune observation"
                          />
                        ) : (
                          <p className="text-base text-gray-900 whitespace-pre-wrap">
                            {account.autresObservations || "-"}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Métadonnées */}
                  <div className="pt-6 border-t border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Créé le:</span>{" "}
                        {formatDate(account.createdAt)}
                      </div>
                      <div>
                        <span className="font-medium">
                          Dernière modification:
                        </span>{" "}
                        {formatDate(account.updatedAt)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer - taille fixe, toujours visible */}
                <div className="px-8 py-6 bg-gray-50 border-t border-gray-200 flex justify-between items-center shrink-0">
                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
                      {error}
                    </div>
                  )}

                  <div className="flex gap-4 ml-auto">
                    {!isEditMode ? (
                      <>
                        <button
                          onClick={handleEdit}
                          disabled={!canEditUI}
                          title={
                            !canEditUI
                              ? status === "loading"
                                ? "Session en chargement..."
                                : "Connecte-toi pour modifier"
                              : ""
                          }
                          className="px-6 py-3 bg-afg-green text-white rounded-lg font-medium hover:bg-afg-green/90 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Edit className="w-5 h-5" />
                          Modifier
                        </button>

                        <button
                          onClick={onClose}
                          className="px-6 py-3 bg-afg-navy text-white rounded-lg font-medium hover:bg-afg-navy/90 transition-colors"
                        >
                          Fermer
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={handleCancel}
                          disabled={isSubmitting}
                          className="px-6 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
                        >
                          Annuler
                        </button>
                        <button
                          onClick={handleSubmit}
                          disabled={isSubmitting || !canEditUI}
                          className="px-6 py-3 bg-afg-green text-white rounded-lg font-medium hover:bg-afg-green/90 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Save className="w-5 h-5" />
                          {isSubmitting ? "Enregistrement..." : "Enregistrer"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
