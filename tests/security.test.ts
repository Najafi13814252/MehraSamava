import { beforeEach, expect, it, vi } from 'vitest'
import { readBody, readJson, readForm, assertSameOrigin, RequestError, requestError } from '@/lib/security/request'
import { rateLimit, clientAddress, limitOtpSend } from '@/lib/security/rate-limit'
import { adminAuthVersion, totpAt, verifyAdminTotp } from '@/lib/auth/admin-security'
import { getCurrentUser } from '@/lib/auth/session'
import { db } from './support/db'
import { user, jsonRequest } from './support/fixtures'

const { cookies } = vi.hoisted(() => ({ cookies: { get: vi.fn() } }))
vi.mock('next/headers', () => ({ cookies: async () => cookies }))
beforeEach(() => cookies.get.mockReset())
it('rejects cross-origin, missing-origin and cross-site login requests', () => {
  for (const headers of [{}, { origin: 'https://evil.invalid' }, { origin: 'http://localhost:3000', 'sec-fetch-site': 'cross-site' }]) {
    expect(() => assertSameOrigin(new Request('http://localhost:3000/login', { headers: headers as HeadersInit }))).toThrow(RequestError)
  }
  vi.stubEnv('APP_URL', '')
  expect(() => assertSameOrigin(jsonRequest({}))).toThrow(RequestError)
})
it('blocks text/plain JSON forms even when their bodies are valid JSON', async () => {
  const request = new Request('http://localhost:3000/api/verify-otp', { method: 'POST', headers: { origin: 'http://localhost:3000', 'content-type': 'text/plain' }, body: '{"mobile":"09123456789","code":"123456","padding":"="}\r\n' })
  await expect(readJson(request)).rejects.toMatchObject({ status: 415 })
  expect(await readJson(jsonRequest({ ok: true }))).toEqual({ ok: true })
})
it('bounds chunked bodies without trusting Content-Length, and cancels excess input', async () => {
  const cancel = vi.fn()
  const body = new ReadableStream({ start(controller) { controller.enqueue(new Uint8Array(4)); controller.enqueue(new Uint8Array(5)) }, cancel })
  const request = new Request('http://localhost', { method: 'POST', body, duplex: 'half' } as RequestInit)
  await expect(readBody(request, 8)).rejects.toMatchObject({ status: 413 })
  expect(cancel).toHaveBeenCalled()
  expect(await readBody(new Request('http://localhost'), 10)).toHaveLength(0)
})
it.each(['99999', 'garbage', '-1'])('rejects invalid or excessive Content-Length %s', async length => {
  await expect(readBody(new Request('http://localhost', { headers: { 'content-length': length } }), 100)).rejects.toMatchObject({ status: 413 })
})
it('rejects malformed JSON/UTF-8 and malformed or wrong-type forms', async () => {
  await expect(readJson(new Request('http://localhost', { method: 'POST', headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' }, body: '{' }))).rejects.toMatchObject({ status: 400 })
  await expect(readForm(jsonRequest({}), 1024)).rejects.toMatchObject({ status: 415 })
  await expect(readForm(new Request('http://localhost', { method: 'POST', headers: { 'content-type': 'multipart/form-data; boundary=test' }, body: 'invalid' }), 1024)).rejects.toMatchObject({ status: 400 })
  const form = await readForm(new Request('http://localhost', { method: 'POST', body: new URLSearchParams({ Token: 'test' }) }), 1024)
  expect(form.get('Token')).toBe('test')
  expect(requestError(new Error('private'))).toBeNull()
  const response = requestError(new RequestError(429, 'limited', 30))!
  expect(response.status).toBe(429); expect(response.headers.get('retry-after')).toBe('30')
})
it('never trusts forwarding headers unless configured and syntactically valid', () => {
  const request = new Request('http://localhost', { headers: { 'x-forwarded-for': '1.2.3.4', 'x-real-ip': '127.0.0.1' } })
  vi.stubEnv('CLIENT_IP_HEADER', '')
  expect(clientAddress(request)).toBe('shared')
  vi.stubEnv('CLIENT_IP_HEADER', 'x-real-ip')
  expect(clientAddress(request)).toBe('127.0.0.1')
  request.headers.set('x-real-ip', '1.2.3.4,5.6.7.8')
  expect(clientAddress(request)).toBe('shared')
})
it('uses parameterized database increments and hashes identifiers before storage', async () => {
  await rateLimit([{ key: 'private-mobile', limit: 2, windowMs: 60000 }])
  const args = db.$queryRaw.mock.calls[0]
  expect(args[1]).toMatch(/^[a-f0-9]{64}$/)
  expect(args).not.toContain('private-mobile')
  db.$queryRaw.mockResolvedValue([{ count: 3, retryAfter: 44 }])
  await expect(rateLimit([{ key: 'same', limit: 2, windowMs: 60000 }])).rejects.toMatchObject({ status: 429, retryAfter: 44 })
})
it('applies all SMS cost quotas and rejects invalid budget configuration', async () => {
  await limitOtpSend(jsonRequest({}), user.mobile)
  expect(db.$queryRaw).toHaveBeenCalledTimes(5)
  vi.stubEnv('SMS_DAILY_LIMIT', '-1')
  await expect(limitOtpSend(jsonRequest({}), user.mobile)).rejects.toThrow('SMS_DAILY_LIMIT')
})
const secret = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'
it.each([[59, '287082'], [1111111109, '081804'], [1111111111, '050471'], [1234567890, '005924'], [2000000000, '279037'], [20000000000, '353130']])('matches RFC 6238 SHA-1 vectors at %s seconds (six-digit suffix)', (seconds, code) => {
  expect(totpAt(secret, Math.floor(Number(seconds) / 30))).toBe(code)
})
it('requires allowlisted admin configuration, allows clock skew, and rejects invalid codes', () => {
  vi.stubEnv('ADMIN_PHONE_NUMBERS', user.mobile)
  vi.stubEnv('ADMIN_TOTP_SECRETS', JSON.stringify({ [user.mobile]: secret }))
  const now = 1234567890000
  const step = Math.floor(now / 30000)
  expect(adminAuthVersion(user.mobile)).toMatch(/^[a-f0-9]{64}$/)
  for (const offset of [-1, 0, 1]) expect(verifyAdminTotp(user.mobile, totpAt(secret, step + offset), now)).toBe(step + offset)
  for (const code of [undefined, 'x', '000000']) expect(verifyAdminTotp(user.mobile, code, now)).toBeNull()
  expect(verifyAdminTotp('09999999999', '123456')).toBeNull()
  for (const value of ['invalid', 'null', '[]', '{}', JSON.stringify({ [user.mobile]: 123 }), JSON.stringify({ [user.mobile]: 'short' })]) {
    vi.stubEnv('ADMIN_TOTP_SECRETS', value)
    expect(adminAuthVersion(user.mobile)).toBeNull()
  }
})
it('invalidates old admin sessions on allowlist removal or TOTP rotation', async () => {
  cookies.get.mockReturnValue({ value: 'a'.repeat(64) })
  vi.stubEnv('ADMIN_PHONE_NUMBERS', user.mobile); vi.stubEnv('ADMIN_TOTP_SECRETS', JSON.stringify({ [user.mobile]: secret }))
  db.session.findUnique.mockResolvedValue({ user: { ...user, role: 'ADMIN' }, expiresAt: new Date(Date.now() + 60000), adminAuthVersion: adminAuthVersion(user.mobile) })
  expect(await getCurrentUser()).toMatchObject({ role: 'ADMIN' })
  vi.stubEnv('ADMIN_TOTP_SECRETS', JSON.stringify({ [user.mobile]: 'A'.repeat(32) }))
  expect(await getCurrentUser()).toBeNull()
  vi.stubEnv('ADMIN_PHONE_NUMBERS', '')
  expect(await getCurrentUser()).toBeNull()
})
it('rejects malformed session tokens before querying the database', async () => {
  cookies.get.mockReturnValue({ value: 'forged' })
  expect(await getCurrentUser()).toBeNull()
  expect(db.session.findUnique).not.toHaveBeenCalled()
})
