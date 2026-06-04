import Link from 'next/link'
import LogoutButton from './_components/LogoutButton'

export default function LandlordLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <span className="font-bold text-lg">Clarone</span>
        <nav className="flex items-center gap-6 text-sm">
          <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">Dashboard</Link>
          <Link href="/properties" className="text-gray-600 hover:text-gray-900">Properties</Link>
          <Link href="/invitations" className="text-gray-600 hover:text-gray-900">Invitations</Link>
          <Link href="/reports" className="text-gray-600 hover:text-gray-900">Reports</Link>
          <LogoutButton />
        </nav>
      </header>
      <main className="flex-1 px-6 py-8 max-w-6xl mx-auto w-full">{children}</main>
    </div>
  )
}
