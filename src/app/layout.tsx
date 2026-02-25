import type { Metadata } from 'next'
import { Work_Sans } from 'next/font/google'
import './globals.css'

const workSans = Work_Sans({ 
  subsets: ['latin'],
  variable: '--font-mark',
  weight: ['300', '400', '500', '600', '700']
})

export const metadata: Metadata = {
  title: 'AFG Bank - Gestion des Comptes',
  description: 'Application de gestion des comptes bancaires AFG Bank',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={`${workSans.variable} font-mark antialiased`}>
        {children}
      </body>
    </html>
  )
}
