import { Router, type Router as RouterType, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { v4 as uuidv4 } from 'uuid'
import { prisma } from '../lib/prisma.js'
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  REFRESH_COOKIE,
  ACCESS_COOKIE,
  refreshCookieOptions,
  accessCookieOptions,
} from '../lib/jwt.js'
import { validate } from '../middleware/validate.js'
import { requireAuth, AuthRequest } from '../middleware/auth.js'

const router: RouterType = Router()

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().optional(),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

// POST /api/auth/register
router.post('/register', validate(registerSchema), async (req: Request, res: Response) => {
  const { email, password, firstName, lastName, phone } = req.body

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    res.status(409).json({ error: 'Email already in use', requestId: req.headers['x-request-id'] })
    return
  }

  const passwordHash = await bcrypt.hash(password, 12)
  const emailVerificationToken = uuidv4()
  const emailVerifyExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000)

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      firstName,
      lastName,
      phone,
      emailVerificationToken,
      emailVerifyExpiry,
    },
  })

  // Mock email — log verification link to console
  const verifyUrl = `${process.env.FRONTEND_URL}/verify-email?token=${emailVerificationToken}`
  console.log(`\n📧 [MOCK EMAIL] Verify email for ${email}:\n   ${verifyUrl}\n`)

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: 'USER_REGISTERED',
      entityType: 'User',
      entityId: user.id,
      ipAddress: req.ip,
    },
  })

  res.status(201).json({
    data: {
      message: 'Account created. Check your email to verify your account.',
      userId: user.id,
    },
    requestId: req.headers['x-request-id'],
  })
})

// POST /api/auth/verify-email
router.post('/verify-email', async (req: Request, res: Response) => {
  const { token } = req.body
  if (!token) {
    res.status(400).json({ error: 'Token required', requestId: req.headers['x-request-id'] })
    return
  }

  const user = await prisma.user.findUnique({ where: { emailVerificationToken: token } })
  if (!user || !user.emailVerifyExpiry || user.emailVerifyExpiry < new Date()) {
    res.status(400).json({ error: 'Invalid or expired token', requestId: req.headers['x-request-id'] })
    return
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerified: true, emailVerificationToken: null, emailVerifyExpiry: null },
  })

  const accessToken = signAccessToken({ sub: user.id, email: user.email, role: user.role })
  const refreshToken = signRefreshToken(user.id)

  res
    .cookie(ACCESS_COOKIE, accessToken, accessCookieOptions)
    .cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions)
    .json({
      data: {
        user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role },
      },
      requestId: req.headers['x-request-id'],
    })
})

// POST /api/auth/login
router.post('/login', validate(loginSchema), async (req: Request, res: Response) => {
  const { email, password } = req.body

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) {
    res.status(401).json({ error: 'Invalid credentials', requestId: req.headers['x-request-id'] })
    return
  }

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) {
    res.status(401).json({ error: 'Invalid credentials', requestId: req.headers['x-request-id'] })
    return
  }

  if (!user.emailVerified) {
    res.status(403).json({ error: 'Please verify your email before logging in', requestId: req.headers['x-request-id'] })
    return
  }

  const accessToken = signAccessToken({ sub: user.id, email: user.email, role: user.role })
  const refreshToken = signRefreshToken(user.id)

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: 'USER_LOGIN',
      entityType: 'User',
      entityId: user.id,
      ipAddress: req.ip,
    },
  })

  res
    .cookie(ACCESS_COOKIE, accessToken, accessCookieOptions)
    .cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions)
    .json({
      data: {
        user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role },
      },
      requestId: req.headers['x-request-id'],
    })
})

// POST /api/auth/refresh
router.post('/refresh', async (req: Request, res: Response) => {
  const token = req.cookies?.[REFRESH_COOKIE]
  if (!token) {
    res.status(401).json({ error: 'No refresh token', requestId: req.headers['x-request-id'] })
    return
  }

  try {
    const payload = verifyRefreshToken(token)
    const user = await prisma.user.findUnique({ where: { id: payload.sub } })
    if (!user) {
      res.status(401).json({ error: 'User not found', requestId: req.headers['x-request-id'] })
      return
    }

    const newAccessToken = signAccessToken({ sub: user.id, email: user.email, role: user.role })
    const newRefreshToken = signRefreshToken(user.id)

    res
      .cookie(ACCESS_COOKIE, newAccessToken, accessCookieOptions)
      .cookie(REFRESH_COOKIE, newRefreshToken, refreshCookieOptions)
      .json({ data: { ok: true }, requestId: req.headers['x-request-id'] })
  } catch {
    res.status(401).json({ error: 'Invalid refresh token', requestId: req.headers['x-request-id'] })
  }
})

// POST /api/auth/logout
router.post('/logout', (req: Request, res: Response) => {
  res
    .clearCookie(ACCESS_COOKIE)
    .clearCookie(REFRESH_COOKIE)
    .json({ data: { ok: true }, requestId: req.headers['x-request-id'] })
})

// GET /api/auth/me
router.get('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: { id: true, email: true, firstName: true, lastName: true, role: true, emailVerified: true },
  })
  res.json({ data: { user }, requestId: req.headers['x-request-id'] })
})

export default router
