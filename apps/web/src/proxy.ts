import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

const ACCESS_COOKIE = 'clarone_access'
const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback-secret-replace-in-production')

const PROTECTED = ['/dashboard', '/properties', '/invitations', '/reports', '/billing']
const AUTH_PAGES = ['/login', '/register']

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const token = req.cookies.get(ACCESS_COOKIE)?.value

  const isProtected = PROTECTED.some((p) => pathname.startsWith(p))
  const isAuthPage = AUTH_PAGES.some((p) => pathname.startsWith(p))

  if (isProtected) {
    if (!token) return NextResponse.redirect(new URL('/login', req.url))
    try {
      await jwtVerify(token, secret)
      return NextResponse.next()
    } catch {
      const res = NextResponse.redirect(new URL('/login', req.url))
      res.cookies.delete(ACCESS_COOKIE)
      return res
    }
  }

  if (isAuthPage && token) {
    try {
      await jwtVerify(token, secret)
      return NextResponse.redirect(new URL('/dashboard', req.url))
    } catch {
      // expired — let them through to login
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/properties/:path*',
    '/invitations/:path*',
    '/reports/:path*',
    '/billing/:path*',
    '/login',
    '/register',
  ],
}
