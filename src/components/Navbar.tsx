'use client'

import { signOut, useSession } from 'next-auth/react'
import { LogOut, User, LayoutDashboard, Users, History, BarChart2 } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Navbar() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const userRole = (session?.user as any)?.role

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo and Navigation */}
          <div className="flex items-center space-x-6">
            <div className="w-40 h-12 bg-afg-navy rounded-lg flex items-center justify-center">
              <span className="text-lg font-bold text-white">AFG BANK</span>
            </div>

            {/* Navigation Links */}
            <div className="hidden md:flex items-center space-x-2">
              <Link
                href="/dashboard"
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  pathname === '/dashboard'
                    ? 'bg-afg-navy text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <LayoutDashboard className="w-5 h-5" />
                <span className="font-medium">Dashboard</span>
              </Link>

              <Link
                href="/dashboard/history"
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  pathname === '/dashboard/history'
                    ? 'bg-afg-navy text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <History className="w-5 h-5" />
                <span className="font-medium">Historique</span>
              </Link>

              <Link
                href="/dashboard/statistics"
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  pathname === '/dashboard/statistics'
                    ? 'bg-afg-navy text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <BarChart2 className="w-5 h-5" />
                <span className="font-medium">Statistiques</span>
              </Link>

              {userRole === 'admin' && (
                <Link
                  href="/dashboard/users"
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                    pathname === '/dashboard/users'
                      ? 'bg-afg-navy text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Users className="w-5 h-5" />
                  <span className="font-medium">Utilisateurs</span>
                </Link>
              )}
            </div>
          </div>

          {/* User menu */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3 px-4 py-2 rounded-lg bg-gray-50">
              <div className="w-10 h-10 bg-afg-navy rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-gray-900">
                  {session?.user?.name || session?.user?.email}
                </p>
                <p className="text-xs text-gray-500">
                  {userRole === 'admin' ? 'Administrateur' : userRole === 'superuser' ? 'Superutilisateur' : 'Utilisateur'}
                </p>
              </div>
            </div>

            <button
              onClick={() => signOut({ callbackUrl: '/auth/signin' })}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors group"
              title="Déconnexion"
            >
              <LogOut className="w-5 h-5 text-gray-600 group-hover:text-afg-red transition-colors" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
