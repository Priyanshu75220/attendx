import crypto from 'node:crypto'

const secret = () => {
  if (!process.env.QR_SECRET) throw new Error('QR_SECRET is not configured')
  return process.env.QR_SECRET
}

export function createQrToken(sessionId) {
  const ttl = Math.max(10, Math.min(30, Number(process.env.QR_TTL_SECONDS) || 20))
  const payload = { sid: String(sessionId), exp: Math.floor(Date.now() / 1000) + ttl, nonce: crypto.randomUUID() }
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const signature = crypto.createHmac('sha256', secret()).update(body).digest('base64url')
  return { token: body + '.' + signature, expiresIn: ttl }
}

export function verifyQrToken(token, sessionId) {
  if (typeof token !== 'string') return false
  const [body, signature] = token.split('.')
  if (!body || !signature) return false
  const expected = crypto.createHmac('sha256', secret()).update(body).digest()
  let supplied
  try { supplied = Buffer.from(signature, 'base64url') } catch { return false }
  if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) return false
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString())
    return payload.sid === String(sessionId) && payload.exp > Math.floor(Date.now() / 1000)
  } catch { return false }
}
