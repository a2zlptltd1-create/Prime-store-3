import { cookies } from 'next/headers'
import crypto from 'crypto'
import { db } from './db'

const SECRET = process.env.AUTH_SECRET || 'primestore-demo-secret-key-2024'
const SESSION_COOKIE = 'ps_session'
const SESSION_MAX_AGE = 60 * 60 * 24 * 7 // 7 days

export interface SessionUser {
  id: string
  email: string
  name: string
  role: 'CUSTOMER' | 'ADMIN'
}

function sign(payload: string) {
  return crypto.createHmac('sha256', SECRET).update(payload).digest('hex')
}

export function createSessionToken(user: SessionUser) {
  const payload = JSON.stringify(user)
  const encoded = Buffer.from(payload).toString('base64url')
  const sig = sign(encoded)
  return `${encoded}.${sig}`
}

export function verifySessionToken(token: string): SessionUser | null {
  try {
    const [encoded, sig] = token.split('.')
    if (!encoded || !sig) return null
    if (sign(encoded) !== sig) return null
    const payload = Buffer.from(encoded, 'base64url').toString('utf8')
    return JSON.parse(payload) as SessionUser
  } catch {
    return null
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (!token) return null
  return verifySessionToken(token)
}

export async function setSession(user: SessionUser) {
  const store = await cookies()
  const token = createSessionToken(user)
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    path: '/',
    maxAge: SESSION_MAX_AGE,
  })
}

export async function clearSession() {
  const store = await cookies()
  store.delete(SESSION_COOKIE)
}

// Demo password hashing (NOT production-grade). For demo only.
export function hashPassword(pw: string) {
  return 'demo$' + Buffer.from(pw).toString('base64')
}

export function verifyPassword(pw: string, hash: string) {
  return hashPassword(pw) === hash
}

export async function getCurrentUser() {
  const session = await getSession()
  if (!session) return null
  return db.user.findUnique({ where: { id: session.id } })
}

export async function requireAdmin() {
  const user = await getCurrentUser()
  if (!user || user.role !== 'ADMIN') return null
  return user
}
