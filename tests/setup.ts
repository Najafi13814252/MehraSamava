import { beforeEach, afterEach, vi } from 'vitest'
import { resetDb } from './support/db'

vi.mock('@/lib/prisma', async () => ({ prisma: (await import('./support/db')).db }))
vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(), updateTag: vi.fn(), cacheLife: vi.fn(), cacheTag: vi.fn(), io: vi.fn(),
}))

beforeEach(() => {
  resetDb()
  vi.stubEnv('OTP_SECRET', 'test-only-secret')
  vi.stubEnv('APP_URL', 'http://localhost:3000')
  vi.stubEnv('MEHRA_MERCHANT_ID', 'test-merchant')
  vi.stubEnv('MEHRA_MODE', 'live')
  vi.stubEnv('SEP_TERMINAL_ID', '123456')
  // Unexpected network access must fail rather than send an SMS or a payment.
  vi.stubGlobal('fetch', vi.fn(() => { throw new Error('Unexpected network request in test') }))
})

afterEach(() => { vi.useRealTimers() })
