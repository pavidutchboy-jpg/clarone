const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface FetchOptions extends RequestInit {
  data?: unknown
}

async function apiFetch<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const { data, ...rest } = options
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...rest.headers,
    },
    body: data ? JSON.stringify(data) : rest.body,
  })

  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Request failed')
  return json
}

export const api = {
  auth: {
    register: (body: { email: string; password: string; firstName: string; lastName: string; phone?: string }) =>
      apiFetch('/api/auth/register', { method: 'POST', data: body }),

    login: (body: { email: string; password: string }) =>
      apiFetch<{ data: { user: { id: string; email: string; firstName: string; lastName: string; role: string } } }>(
        '/api/auth/login',
        { method: 'POST', data: body }
      ),

    logout: () => apiFetch('/api/auth/logout', { method: 'POST' }),

    me: () =>
      apiFetch<{ data: { user: { id: string; email: string; firstName: string; lastName: string; role: string } } }>(
        '/api/auth/me'
      ),

    verifyEmail: (token: string) =>
      apiFetch('/api/auth/verify-email', { method: 'POST', data: { token } }),
  },
}
