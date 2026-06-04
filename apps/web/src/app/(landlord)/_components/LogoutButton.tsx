'use client'

import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'

export default function LogoutButton() {
  const router = useRouter()

  async function handleLogout() {
    await api.auth.logout()
    router.push('/login')
    router.refresh()
  }

  return (
    <button onClick={handleLogout} className="text-gray-500 hover:text-gray-900">
      Sign out
    </button>
  )
}
