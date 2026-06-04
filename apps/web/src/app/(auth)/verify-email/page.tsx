'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { api } from '@/lib/api'

export default function VerifyEmailPage() {
  const router = useRouter()
  const params = useSearchParams()
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying')
  const [error, setError] = useState('')

  useEffect(() => {
    const token = params.get('token')
    if (!token) { setStatus('error'); setError('Missing token'); return }

    api.auth.verifyEmail(token)
      .then(() => { setStatus('success'); setTimeout(() => router.push('/dashboard'), 1500) })
      .catch((err) => { setStatus('error'); setError(err.message) })
  }, [params, router])

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
      {status === 'verifying' && <p className="text-gray-500">Verifying your email…</p>}
      {status === 'success' && (
        <>
          <div className="text-4xl mb-4">✅</div>
          <h2 className="text-xl font-semibold">Email verified!</h2>
          <p className="text-gray-500 text-sm mt-2">Redirecting to your dashboard…</p>
        </>
      )}
      {status === 'error' && (
        <>
          <div className="text-4xl mb-4">❌</div>
          <h2 className="text-xl font-semibold">Verification failed</h2>
          <p className="text-red-500 text-sm mt-2">{error}</p>
        </>
      )}
    </div>
  )
}
