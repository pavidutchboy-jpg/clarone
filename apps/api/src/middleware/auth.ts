import { Request, Response, NextFunction } from 'express'
import { verifyAccessToken, ACCESS_COOKIE } from '../lib/jwt.js'

export interface AuthRequest extends Request {
  user?: { id: string; email: string; role: string }
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const token = req.cookies?.[ACCESS_COOKIE]

  if (!token) {
    res.status(401).json({ error: 'Unauthorized', requestId: req.headers['x-request-id'] })
    return
  }

  try {
    const payload = verifyAccessToken(token)
    req.user = { id: payload.sub, email: payload.email, role: payload.role }
    next()
  } catch {
    res.status(401).json({ error: 'Invalid or expired token', requestId: req.headers['x-request-id'] })
  }
}

export function requireRole(role: string) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (req.user?.role !== role) {
      res.status(403).json({ error: 'Forbidden', requestId: req.headers['x-request-id'] })
      return
    }
    next()
  }
}
