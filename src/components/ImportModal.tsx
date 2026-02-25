'use client'

import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Upload, FileSpreadsheet, AlertCircle, CheckCircle } from 'lucide-react'

interface ImportModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function ImportModal({ isOpen, onClose, onSuccess }: ImportModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isImporting, setIsImporting] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{
    message: string
    created: number
    totalRows: number
    errors: string[]
  } | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const validTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel',
        'text/csv',
      ]
      const validExtensions = ['.xlsx', '.xls', '.csv']
      const extension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'))

      if (!validTypes.includes(file.type) && !validExtensions.includes(extension)) {
        setError('Format de fichier non supporté. Utilisez .xlsx, .xls ou .csv')
        setSelectedFile(null)
        return
      }

      setSelectedFile(file)
      setError('')
      setResult(null)
    }
  }

  const handleImport = async () => {
    if (!selectedFile) return

    setIsImporting(true)
    setError('')
    setResult(null)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)

      const response = await fetch('/api/accounts/import', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Erreur lors de l'importation")
      }

      setResult(data)

      if (data.created > 0) {
        onSuccess()
      }
    } catch (err: any) {
      setError(err.message || "Erreur lors de l'importation")
    } finally {
      setIsImporting(false)
    }
  }

  const handleClose = () => {
    setSelectedFile(null)
    setError('')
    setResult(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
              {/* Header */}
              <div className="bg-gradient-to-r from-afg-navy to-[#000842] px-6 py-4 flex justify-between items-center rounded-t-2xl shrink-0">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Importer des Comptes
                </h2>
                <button
                  onClick={handleClose}
                  className="text-white/80 hover:text-white hover:bg-white/10 p-2 rounded-lg transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 overflow-y-auto flex-1">
                {error && (
                  <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <span className="text-sm">{error}</span>
                  </div>
                )}

                {result && (
                  <div className={`mb-4 px-4 py-3 rounded-lg border ${
                    result.errors.length === 0
                      ? 'bg-green-50 border-green-200 text-green-700'
                      : 'bg-yellow-50 border-yellow-200 text-yellow-800'
                  }`}>
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="w-5 h-5 shrink-0" />
                      <span className="text-sm font-semibold">{result.message}</span>
                    </div>
                    <div className="text-xs space-y-1 ml-7">
                      <p>Total lignes: {result.totalRows}</p>
                      <p>Comptes créés: {result.created}</p>
                      {result.errors.length > 0 && (
                        <p>Erreurs: {result.errors.length}</p>
                      )}
                    </div>
                    {result.errors.length > 0 && (
                      <div className="mt-3 ml-7">
                        <p className="text-xs font-semibold mb-1">Détails des erreurs :</p>
                        <div className="max-h-32 overflow-y-auto text-xs space-y-1">
                          {result.errors.map((err, i) => (
                            <p key={i} className="text-red-600">{err}</p>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {!result && (
                  <>
                    {/* Zone de drop/upload */}
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-afg-green hover:bg-afg-green/5 transition-all cursor-pointer"
                    >
                      <FileSpreadsheet className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      {selectedFile ? (
                        <>
                          <p className="text-sm font-semibold text-afg-navy">{selectedFile.name}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {(selectedFile.size / 1024).toFixed(1)} Ko
                          </p>
                          <p className="text-xs text-afg-green mt-2">Cliquez pour changer de fichier</p>
                        </>
                      ) : (
                        <>
                          <p className="text-sm font-medium text-gray-700">
                            Cliquez pour sélectionner un fichier
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Formats acceptés : .xlsx, .xls, .csv
                          </p>
                        </>
                      )}
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    {/* Colonnes attendues */}
                    <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-sm font-medium text-blue-800 mb-2">Colonnes attendues :</p>
                      <div className="grid grid-cols-2 gap-1 text-xs text-blue-700">
                        <span>N°</span>
                        <span>Code succursale</span>
                        <span>Numéro de compte</span>
                        <span>Numéro client</span>
                        <span>Nom du compte</span>
                        <span>Date d'ouverture</span>
                        <span>Classe de compte</span>
                        <span>CUSTOMER_TYPE</span>
                        <span>RM</span>
                        <span>CHECKER_NAME</span>
                        <span>Date de traitement</span>
                        <span>ANOMALIES</span>
                        <span>ANOMALIES IDENTIFIEES</span>
                        <span>STATUT</span>
                        <span>DEADLINE</span>
                        <span>DATE DE CORRECTION</span>
                        <span>RESEAU D'AGENCE</span>
                        <span>AUTRES OBSERVATIONS</span>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Actions */}
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-3 rounded-b-2xl shrink-0">
                <button
                  onClick={handleClose}
                  disabled={isImporting}
                  className="px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-100 transition-colors disabled:opacity-50"
                >
                  {result ? 'Fermer' : 'Annuler'}
                </button>
                {!result && (
                  <button
                    onClick={handleImport}
                    disabled={isImporting || !selectedFile}
                    className="px-4 py-2 bg-afg-green text-white rounded-lg font-medium hover:bg-afg-green/90 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Upload className="w-4 h-4" />
                    {isImporting ? 'Importation...' : 'Importer'}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
