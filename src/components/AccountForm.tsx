"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Save, AlertCircle } from "lucide-react";
import { AccountRecordFormData } from "@/types";

const ALL_RESEAUX = [
  "RGA ABIDJAN SUD",
  "RGA ABIDJAN CENTRE",
  "RGA ABIDJAN EST",
  "RGA ABIDJAN EXTENSION",
  "RGA BOUAKE",
  "RGA DALOA",
  "RGA GAGNOA",
  "RGA ABENGOUROU",
  "RGA KORHOGO",
  "RGA SAN-PEDRO",
];

interface AccountFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: AccountRecordFormData) => Promise<void>;
  userReseaux?: string[];
}

export default function AccountForm({
  isOpen,
  onClose,
  onSubmit,
  userReseaux,
}: AccountFormProps) {
  const availableReseaux = userReseaux && userReseaux.length > 0 ? userReseaux : ALL_RESEAUX;
  const [formData, setFormData] = useState<AccountRecordFormData>({
    codeSuccursale: "",
    numeroCompte: "",
    numeroClient: "",
    nomDuCompte: "",
    dateOuverture: "",
    classeDeCompte: "",
    customerType: "",
    rm: "",
    checkerName: "",
    dateDeTraitement: "",
    statut: "Non traité",
    reseauAgence: "",
    anomalies: "",
    anomaliesIdentifiees: "",
    deadline: "",
    dateDeCorrection: "",
    autresObservations: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await onSubmit(formData);
      setFormData({
        codeSuccursale: "",
        numeroCompte: "",
        numeroClient: "",
        nomDuCompte: "",
        dateOuverture: "",
        classeDeCompte: "",
        customerType: "",
        rm: "",
        checkerName: "",
        dateDeTraitement: "",
        statut: "Non traité",
        reseauAgence: "",
        anomalies: "",
        anomaliesIdentifiees: "",
        deadline: "",
        dateDeCorrection: "",
        autresObservations: "",
      });
      onClose();
    } catch (err) {
      setError("Erreur lors de la création du compte");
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
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-afg-navy to-[#000842] px-8 py-6 flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-white">
                    Nouveau Compte
                  </h2>
                  <button
                    onClick={onClose}
                    className="text-white/80 hover:text-white hover:bg-white/10 p-2 rounded-lg transition-all"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {/* Form */}
                <form
                  onSubmit={handleSubmit}
                  className="p-8 overflow-y-auto max-h-[calc(90vh-120px)]"
                >
                  {error && (
                    <div className="mb-6 bg-afg-red/10 border border-afg-red/30 text-afg-red px-4 py-3 rounded-lg flex items-center gap-2">
                      <AlertCircle className="w-5 h-5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Informations principales */}
                    <div className="md:col-span-2">
                      <h3 className="text-lg font-semibold text-afg-navy mb-4 flex items-center gap-2">
                        <div className="w-1 h-6 bg-afg-green rounded-full" />
                        Informations Principales
                      </h3>
                    </div>

                    <div>
                      <label className="label">Code Succursale *</label>
                      <input
                        type="text"
                        name="codeSuccursale"
                        value={formData.codeSuccursale}
                        onChange={handleChange}
                        className="input-field"
                        required
                      />
                    </div>

                    <div>
                      <label className="label">
                        Numéro de Compte * (12 chiffres)
                      </label>
                      <input
                        type="text"
                        name="numeroCompte"
                        value={formData.numeroCompte}
                        onChange={handleChange}
                        className="input-field"
                        pattern="[0-9]{12}"
                        maxLength={12}
                        title="Le numéro de compte doit contenir exactement 12 chiffres"
                        required
                      />
                    </div>

                    <div>
                      <label className="label">
                        Numéro Client * (9 chiffres)
                      </label>
                      <input
                        type="text"
                        name="numeroClient"
                        value={formData.numeroClient}
                        onChange={handleChange}
                        className="input-field"
                        pattern="[0-9]{9}"
                        maxLength={9}
                        title="Le numéro client doit contenir exactement 9 chiffres"
                        required
                      />
                    </div>

                    <div>
                      <label className="label">Nom du Compte *</label>
                      <input
                        type="text"
                        name="nomDuCompte"
                        value={formData.nomDuCompte}
                        onChange={handleChange}
                        className="input-field"
                        required
                      />
                    </div>

                    <div>
                      <label className="label">Date d'Ouverture *</label>
                      <input
                        type="date"
                        name="dateOuverture"
                        value={formData.dateOuverture}
                        onChange={handleChange}
                        className="input-field"
                        required
                      />
                    </div>

                    <div>
                      <label className="label">Classe de Compte *</label>
                      <input
                        type="text"
                        name="classeDeCompte"
                        value={formData.classeDeCompte}
                        onChange={handleChange}
                        className="input-field"
                        required
                      />
                    </div>

                    <div>
                      <label className="label">Type de Client *</label>
                      <select
                        name="customerType"
                        value={formData.customerType}
                        onChange={handleChange}
                        className="input-field"
                        required
                      >
                        <option value="">Sélectionnez...</option>
                        <option value="Particulier">Particulier</option>
                        <option value="Entreprise">Entreprise</option>
                        <option value="PME">PME</option>
                        <option value="Corporate">Corporate</option>
                      </select>
                    </div>

                    <div>
                      <label className="label">Réseau d'Agence *</label>

                      <select
                        name="reseauAgence"
                        value={formData.reseauAgence || ""}
                        onChange={handleChange}
                        className="input-field"
                        required
                      >
                        <option value="" disabled>
                          Sélectionner un réseau d'agence
                        </option>
                        {availableReseaux.map((reseau) => (
                          <option key={reseau} value={reseau}>
                            {reseau}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Gestion et traitement */}
                    <div className="md:col-span-2 mt-6">
                      <h3 className="text-lg font-semibold text-afg-navy mb-4 flex items-center gap-2">
                        <div className="w-1 h-6 bg-afg-green rounded-full" />
                        Gestion et Traitement
                      </h3>
                    </div>

                    <div>
                      <label className="label">Relationship Manager *</label>
                      <input
                        type="text"
                        name="rm"
                        value={formData.rm}
                        onChange={handleChange}
                        className="input-field"
                        required
                      />
                    </div>

                    <div>
                      <label className="label">Checker Name *</label>
                      <input
                        type="text"
                        name="checkerName"
                        value={formData.checkerName}
                        onChange={handleChange}
                        className="input-field"
                        required
                      />
                    </div>

                    <div>
                      <label className="label">Date de Traitement *</label>
                      <input
                        type="date"
                        name="dateDeTraitement"
                        value={formData.dateDeTraitement}
                        onChange={handleChange}
                        className="input-field"
                        required
                      />
                    </div>

                    <div>
                      <label className="label">Statut *</label>
                      <select
                        name="statut"
                        value={formData.statut}
                        onChange={handleChange}
                        className="input-field"
                        required
                      >
                        <option value="Non traité">Non traité</option>
                        <option value="Absent">Absent</option>
                        <option value="En Cours">En Cours</option>
                        <option value="Conforme">Conforme</option>
                        <option value="Non Conforme">Non Conforme</option>
                        <option value="Cloturée">Cloturée</option>
                      </select>
                    </div>

                    {/* Anomalies et corrections */}
                    <div className="md:col-span-2 mt-6">
                      <h3 className="text-lg font-semibold text-afg-navy mb-4 flex items-center gap-2">
                        <div className="w-1 h-6 bg-afg-green rounded-full" />
                        Anomalies et Corrections
                      </h3>
                    </div>

                    <div>
                      <label className="label">Anomalies</label>
                      <textarea
                        name="anomalies"
                        value={formData.anomalies}
                        onChange={handleChange}
                        className="input-field"
                        rows={3}
                      />
                    </div>

                    <div>
                      <label className="label">Anomalies Identifiées</label>
                      <textarea
                        name="anomaliesIdentifiees"
                        value={formData.anomaliesIdentifiees}
                        onChange={handleChange}
                        className="input-field"
                        rows={3}
                      />
                    </div>

                    <div>
                      <label className="label">Deadline</label>
                      <input
                        type="date"
                        name="deadline"
                        value={formData.deadline}
                        onChange={handleChange}
                        className="input-field"
                      />
                    </div>

                    <div>
                      <label className="label">Date de Correction</label>
                      <input
                        type="date"
                        name="dateDeCorrection"
                        value={formData.dateDeCorrection}
                        onChange={handleChange}
                        className="input-field"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="label">Autres Observations</label>
                      <textarea
                        name="autresObservations"
                        value={formData.autresObservations}
                        onChange={handleChange}
                        className="input-field"
                        rows={4}
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end gap-4 mt-8 pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-6 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-primary flex items-center gap-2"
                    >
                      <Save className="w-5 h-5" />
                      {isSubmitting ? "Enregistrement..." : "Enregistrer"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
