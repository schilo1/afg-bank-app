'use client'

import React, { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { History, Calendar, User, FileText, Activity, ChevronLeft, ChevronRight } from 'lucide-react'
import Navbar from '@/components/Navbar'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

interface ActionLog {
  id: string
  userId: string
  userName: string | null
  action: string
  entityType: string
  entityId: string | null
  entityName: string | null
  details: string | null
  createdAt: string
}

export default function HistoryPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [logs, setLogs] = useState<ActionLog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null)
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
  })

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    } else if (status === 'authenticated') {
      fetchLogs()
    }
  }, [status, pagination.page])

  const fetchLogs = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/action-logs?page=${pagination.page}&limit=${pagination.limit}`)
      const data = await response.json()
      setLogs(data.logs)
      setPagination(data.pagination)
    } catch (error) {
      console.error('Erreur lors du chargement des logs:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getActionColor = (action: string) => {
    switch (action) {
      case 'CREATE':
        return 'bg-green-100 text-green-800 border-green-300'
      case 'UPDATE':
        return 'bg-blue-100 text-blue-800 border-blue-300'
      case 'DELETE':
        return 'bg-red-100 text-red-800 border-red-300'
      case 'IMPORT':
        return 'bg-purple-100 text-purple-800 border-purple-300'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'CREATE':
        return 'Création'
      case 'UPDATE':
        return 'Modification'
      case 'DELETE':
        return 'Suppression'
      case 'IMPORT':
        return 'Importation'
      default:
        return action
    }
  }

  const formatDate = (date: string) => {
    return format(new Date(date), "dd MMMM yyyy 'à' HH:mm", { locale: fr })
  }

  if (status === 'loading' || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-afg-navy"></div>
      </div>
    )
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
              <h1 className="text-3xl font-bold text-afg-navy mb-2 flex items-center gap-3">
                <History className="w-8 h-8" />
                Historique des Actions
              </h1>
              <p className="text-gray-600">
                {pagination.total} action(s) enregistrée(s)
              </p>
            </div>
          </div>
        </motion.div>

        {/* Logs Table */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="card overflow-hidden"
        >
          {isLoading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-afg-navy mx-auto"></div>
              <p className="mt-4 text-gray-600">Chargement de l'historique...</p>
            </div>
          ) : logs.length === 0 ? (
            <div className="p-12 text-center">
              <Activity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Aucune action trouvée
              </h3>
              <p className="text-gray-600">
                Les actions effectuées apparaîtront ici
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date & Heure
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Utilisateur
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Action
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Entité
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Détails
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {logs.map((log, index) => {
                      const isExpanded = expandedLogId === log.id
                      let parsedDetails: any = null
                      if (log.details) {
                        try {
                          parsedDetails = JSON.parse(log.details)
                        } catch (e) {
                          parsedDetails = null
                        }
                      }

                      return (
                        <React.Fragment key={log.id}>
                          <motion.tr
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className={`hover:bg-gray-50 transition-colors ${isExpanded ? 'bg-gray-50' : ''}`}
                          >
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2 text-sm text-gray-900">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                {formatDate(log.createdAt)}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-afg-navy rounded-full flex items-center justify-center text-white text-xs font-semibold">
                                  {log.userName?.[0]?.toUpperCase() || 'U'}
                                </div>
                                <div className="text-sm text-gray-900">
                                  {log.userName || 'Utilisateur inconnu'}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span
                                className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getActionColor(log.action)}`}
                              >
                                {getActionLabel(log.action)}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm">
                                <div className="font-medium text-gray-900">
                                  {log.entityType === 'Account' ? 'Compte' : log.entityType}
                                </div>
                                {log.entityName && (
                                  <div className="text-gray-500 text-xs">
                                    {log.entityName}
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              {parsedDetails ? (
                                <button
                                  className="text-sm text-afg-navy hover:text-afg-green transition-colors flex items-center gap-1"
                                  onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                                >
                                  <FileText className="w-4 h-4" />
                                  {isExpanded ? 'Masquer détails' : 'Voir détails'}
                                </button>
                              ) : (
                                <span className="text-sm text-gray-400">-</span>
                              )}
                            </td>
                          </motion.tr>

                          {/* Ligne dépliable avec les détails */}
                          {isExpanded && parsedDetails && (
                            <tr className="bg-gray-50">
                              <td colSpan={5} className="px-6 py-4">
                                <div className="bg-white rounded-lg p-4 border border-gray-200">
                                  <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                    <FileText className="w-4 h-4" />
                                    Détails de l'action
                                  </h4>
                                  <div className="space-y-2">
                                    {Object.entries(parsedDetails).map(([key, value]) => (
                                      <div key={key} className="flex">
                                        <span className="text-sm font-medium text-gray-600 min-w-[150px]">
                                          {key === 'accountNumber' ? 'Numéro de compte' :
                                           key === 'accountName' ? 'Nom du compte' :
                                           key === 'statut' ? 'Statut' : key}:
                                        </span>
                                        <span className="text-sm text-gray-900">
                                          {String(value)}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50">
                  <div className="text-sm text-gray-600">
                    Page {pagination.page} sur {pagination.totalPages}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                      disabled={pagination.page === 1}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Précédent
                    </button>
                    <button
                      onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                      disabled={pagination.page === pagination.totalPages}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      Suivant
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>
      </div>
    </div>
  )
}
