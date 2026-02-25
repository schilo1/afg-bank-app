'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Plus, Users, Shield, Eye, EyeOff, Mail, User as UserIcon, MapPin, ArrowUpDown } from 'lucide-react'
import Navbar from '@/components/Navbar'

const RESEAUX_AGENCE = [
  'RGA ABIDJAN SUD',
  'RGA ABIDJAN CENTRE',
  'RGA ABIDJAN EST',
  'RGA ABIDJAN EXTENSION',
  'RGA BOUAKE',
  'RGA DALOA',
  'RGA GAGNOA',
  'RGA ABENGOUROU',
  'RGA KORHOGO',
  'RGA SAN-PEDRO',
]

interface User {
  id: string
  email: string
  name: string | null
  role: string
  viewableUserIds: string[]
  reseauxAgence: string[]
  createdAt: string
  updatedAt: string
}

export default function UsersPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    } else if (status === 'authenticated' && (session.user as any).role !== 'admin') {
      // Superusers et users réguliers ne peuvent pas accéder à cette page
      router.push('/dashboard')
    }
  }, [status, session, router])

  useEffect(() => {
    if (status === 'authenticated' && (session.user as any).role === 'admin') {
      fetchUsers()
    }
  }, [status, session])

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users')
      const data = await response.json()
      setUsers(data.users)
    } catch (error) {
      console.error('Erreur lors du chargement des utilisateurs:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleOpenPermissions = (user: User) => {
    setSelectedUser(user)
    setIsPermissionsModalOpen(true)
  }

  const handleChangeRole = async (user: User, newRole: string) => {
    const roleLabel = newRole === 'superuser' ? 'Superutilisateur' : newRole === 'user' ? 'Utilisateur' : 'Admin'
    if (!confirm(`Voulez-vous changer le rôle de ${user.name || user.email} en ${roleLabel} ?`)) return

    try {
      const response = await fetch(`/api/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      fetchUsers()
    } catch (err: any) {
      alert(err.message || 'Erreur lors du changement de rôle')
    }
  }

  if (status === 'loading' || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-afg-navy"></div>
      </div>
    )
  }

  if ((session.user as any).role !== 'admin') {
    return null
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
                <Users className="w-8 h-8" />
                Gestion des Utilisateurs
              </h1>
              <p className="text-gray-600">
                {users.length} utilisateur(s) enregistré(s)
              </p>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsCreateModalOpen(true)}
              className="btn-primary flex items-center gap-2 whitespace-nowrap"
            >
              <Plus className="w-5 h-5" />
              Nouvel Utilisateur
            </motion.button>
          </div>
        </motion.div>

        {/* Users Table */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="card overflow-hidden"
        >
          {isLoading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-afg-navy mx-auto"></div>
              <p className="mt-4 text-gray-600">Chargement des utilisateurs...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Aucun utilisateur trouvé
              </h3>
              <p className="text-gray-600 mb-6">
                Commencez par créer un nouvel utilisateur
              </p>
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="btn-primary inline-flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Créer un utilisateur
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Utilisateur
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rôle
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Permissions
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Réseaux d'Agence
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((user, index) => (
                    <motion.tr
                      key={user.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-afg-navy rounded-full flex items-center justify-center text-white font-semibold">
                            {user.name ? user.name[0].toUpperCase() : user.email[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {user.name || 'Sans nom'}
                            </div>
                            <div className="text-sm text-gray-500">ID: {user.id.slice(0, 8)}...</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-sm text-gray-900">
                          <Mail className="w-4 h-4 text-gray-400" />
                          {user.email}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            user.role === 'admin'
                              ? 'bg-purple-100 text-purple-800 border border-purple-200'
                              : user.role === 'superuser'
                              ? 'bg-orange-100 text-orange-800 border border-orange-200'
                              : 'bg-blue-100 text-blue-800 border border-blue-200'
                          }`}
                        >
                          <Shield className="w-3 h-3 mr-1" />
                          {user.role === 'admin' ? 'Admin' : user.role === 'superuser' ? 'Superuser' : 'User'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {(user.role === 'admin' || user.role === 'superuser') && user.viewableUserIds.length > 0 ? (
                          <span className="text-afg-green flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            Peut voir {user.viewableUserIds.length} utilisateur(s)
                          </span>
                        ) : (user.role === 'admin' || user.role === 'superuser') ? (
                          <span className="text-gray-500 flex items-center gap-1">
                            <EyeOff className="w-4 h-4" />
                            Voit tout
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {user.reseauxAgence && user.reseauxAgence.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {user.reseauxAgence.map((reseau: string) => (
                              <span
                                key={reseau}
                                className="px-2 py-0.5 bg-teal-50 text-teal-700 border border-teal-200 rounded text-xs font-medium"
                              >
                                {reseau}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-gray-400">Non assigné</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleOpenPermissions(user)}
                            className="text-afg-navy hover:text-afg-green transition-colors p-2 rounded-lg hover:bg-gray-100 flex items-center gap-1"
                            title="Gérer les permissions"
                          >
                            <Shield className="w-4 h-4" />
                            <span className="hidden lg:inline">Permissions</span>
                          </button>
                          {user.role === 'user' && user.id !== (session.user as any).id && (
                            <button
                              onClick={() => handleChangeRole(user, 'superuser')}
                              className="text-orange-600 hover:text-orange-800 transition-colors p-2 rounded-lg hover:bg-orange-50 flex items-center gap-1"
                              title="Promouvoir en Superutilisateur"
                            >
                              <ArrowUpDown className="w-4 h-4" />
                              <span className="hidden lg:inline">Superuser</span>
                            </button>
                          )}
                          {user.role === 'superuser' && user.id !== (session.user as any).id && (
                            <button
                              onClick={() => handleChangeRole(user, 'user')}
                              className="text-blue-600 hover:text-blue-800 transition-colors p-2 rounded-lg hover:bg-blue-50 flex items-center gap-1"
                              title="Rétrograder en Utilisateur"
                            >
                              <ArrowUpDown className="w-4 h-4" />
                              <span className="hidden lg:inline">User</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>

      {/* Create User Modal */}
      <CreateUserModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => {
          setIsCreateModalOpen(false)
          fetchUsers()
        }}
      />

      {/* Permissions Modal */}
      <PermissionsModal
        isOpen={isPermissionsModalOpen}
        onClose={() => {
          setIsPermissionsModalOpen(false)
          setSelectedUser(null)
        }}
        user={selectedUser}
        allUsers={users}
        onSuccess={() => {
          setIsPermissionsModalOpen(false)
          setSelectedUser(null)
          fetchUsers()
        }}
      />
    </div>
  )
}

// Create User Modal Component
function CreateUserModal({
  isOpen,
  onClose,
  onSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'user',
    reseauxAgence: [] as string[],
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la création')
      }

      setFormData({ email: '', password: '', name: '', role: 'user', reseauxAgence: [] })
      onSuccess()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-full p-4">
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md"
        >
          <div className="bg-gradient-to-r from-afg-navy to-[#000842] px-6 py-4 rounded-t-2xl">
            <h2 className="text-xl font-bold text-white">Nouvel Utilisateur</h2>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="label">Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="label">Mot de passe *</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="input-field"
                  required
                  minLength={6}
                />
              </div>

              <div>
                <label className="label">Nom</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="label">Rôle *</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="input-field"
                  required
                >
                  <option value="user">User</option>
                  <option value="superuser">Superuser</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div>
                <label className="label">Réseaux d'Agence</label>
                <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-200 rounded-lg p-3">
                  {RESEAUX_AGENCE.map((reseau) => (
                    <label
                      key={reseau}
                      className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={formData.reseauxAgence.includes(reseau)}
                        onChange={() => {
                          const current = formData.reseauxAgence
                          if (current.includes(reseau)) {
                            setFormData({ ...formData, reseauxAgence: current.filter((r) => r !== reseau) })
                          } else {
                            setFormData({ ...formData, reseauxAgence: [...current, reseau] })
                          }
                        }}
                        className="w-4 h-4 text-afg-green border-gray-300 rounded focus:ring-afg-green"
                      />
                      <span className="text-sm text-gray-700">{reseau}</span>
                    </label>
                  ))}
                </div>
                {formData.reseauxAgence.length > 0 && (
                  <p className="text-xs text-gray-500 mt-1">
                    {formData.reseauxAgence.length} sélectionné(s)
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-4 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary"
              >
                {isSubmitting ? 'Création...' : 'Créer'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  )
}

// Permissions Modal Component
function PermissionsModal({
  isOpen,
  onClose,
  user,
  allUsers,
  onSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  user: User | null
  allUsers: User[]
  onSuccess: () => void
}) {
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([])
  const [selectedReseaux, setSelectedReseaux] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) {
      setSelectedUserIds(user.viewableUserIds || [])
      setSelectedReseaux(user.reseauxAgence || [])
    }
  }, [user])

  const handleToggleUser = (userId: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setError('')
    setIsSubmitting(true)

    try {
      const response = await fetch(`/api/users/${user.id}/permissions`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ viewableUserIds: selectedUserIds, reseauxAgence: selectedReseaux }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la mise à jour')
      }

      onSuccess()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen || !user) return null

  const otherUsers = allUsers.filter((u) => u.id !== user.id && u.role !== 'admin' && u.role !== 'superuser')

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-full p-4">
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl"
        >
          <div className="bg-gradient-to-r from-afg-navy to-[#000842] px-6 py-4 rounded-t-2xl">
            <h2 className="text-xl font-bold text-white">Gérer les Permissions</h2>
            <p className="text-white/70 text-sm mt-1">
              Utilisateur: {user.name || user.email}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Section Utilisateurs visibles - seulement pour admin/superuser */}
            {(user.role === 'admin' || user.role === 'superuser') && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-afg-navy mb-2 flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Utilisateurs visibles
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Sélectionnez les utilisateurs dont cet utilisateur pourra voir les données.
                  Si aucun utilisateur n'est sélectionné, il verra toutes les données.
                </p>

                {otherUsers.length === 0 ? (
                  <div className="text-center py-4 text-gray-500">
                    <UserIcon className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    Aucun autre utilisateur disponible
                  </div>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {otherUsers.map((otherUser) => (
                      <label
                        key={otherUser.id}
                        className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={selectedUserIds.includes(otherUser.id)}
                          onChange={() => handleToggleUser(otherUser.id)}
                          className="w-5 h-5 text-afg-green border-gray-300 rounded focus:ring-afg-green"
                        />
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">
                            {otherUser.name || 'Sans nom'}
                          </div>
                          <div className="text-sm text-gray-500">{otherUser.email}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Section Réseaux d'Agence */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-afg-navy mb-2 flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Réseaux d'Agence
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Sélectionnez les réseaux d'agence que cet utilisateur pourra traiter.
              </p>

              <div className="space-y-2 max-h-48 overflow-y-auto">
                {RESEAUX_AGENCE.map((reseau) => (
                  <label
                    key={reseau}
                    className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={selectedReseaux.includes(reseau)}
                      onChange={() => {
                        setSelectedReseaux((prev) =>
                          prev.includes(reseau)
                            ? prev.filter((r) => r !== reseau)
                            : [...prev, reseau]
                        )
                      }}
                      className="w-5 h-5 text-afg-green border-gray-300 rounded focus:ring-afg-green"
                    />
                    <span className="text-sm font-medium text-gray-900">{reseau}</span>
                  </label>
                ))}
              </div>
              {selectedReseaux.length > 0 && (
                <p className="text-xs text-gray-500 mt-2">
                  {selectedReseaux.length} sélectionné(s)
                </p>
              )}
            </div>

            <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary"
              >
                {isSubmitting ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
