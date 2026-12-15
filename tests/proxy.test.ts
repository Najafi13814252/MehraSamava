import { beforeEach, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { proxy } from '@/proxy'
import { getUserForSessionToken } from '@/lib/auth/session'
import { user } from './support/fixtures'
vi.mock('@/lib/auth/session', () => ({ getUserForSessionToken: vi.fn() }))
beforeEach(() => vi.mocked(getUserForSessionToken).mockReset().mockResolvedValue(null))
it.each(['/library/book-1/listen', '/library/book-1/chapters', '/checkout', '/payment/result', '/cart', '/profile'])('protects anonymous access to %s and preserves the destination', async pathname => {
  const response = await proxy(new NextRequest(`http://localhost:3000${pathname}`))
  expect(response.status).toBe(307)
  const location = new URL(response.headers.get('location')!)
  expect(location.pathname).toBe('/login')
  expect(location.searchParams.get('next')).toBe(pathname)
})
it.each(['/', '/library', '/library/book-1', '/library-extra'])('allows public catalog discovery at %s without a session', async pathname => {
  expect((await proxy(new NextRequest(`http://localhost:3000${pathname}`))).headers.get('x-middleware-next')).toBe('1')
})
it('rejects invented and expired cookies for protected listening pages', async () => {
  expect((await proxy(new NextRequest('http://localhost:3000/library/book-1/listen', { headers: { cookie: 'auth_session=forged' } }))).status).toBe(307)
})
it('allows authenticated access to home and protected pages, and redirects login', async () => {
  vi.mocked(getUserForSessionToken).mockResolvedValue(user as never)
  expect((await proxy(new NextRequest('http://localhost:3000/login', { headers: { cookie: 'auth_session=token' } }))).headers.get('location')).toBe('http://localhost:3000/library')
  for (const path of ['/', '/library', '/library/book-1/listen']) expect((await proxy(new NextRequest(`http://localhost:3000${path}`, { headers: { cookie: 'auth_session=token' } }))).headers.get('x-middleware-next')).toBe('1')
})
