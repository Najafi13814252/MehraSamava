import { expect, it, vi } from 'vitest'
import { logoutAction } from '@/app/actions/profile'
import { deleteSession } from '@/lib/auth/session'
import { redirect } from 'next/navigation'
vi.mock('@/lib/auth/session', () => ({ deleteSession: vi.fn() }))
vi.mock('next/navigation', () => ({ redirect: vi.fn() }))
it('ends the session before redirecting to the home page', async () => {
  await logoutAction()
  expect(deleteSession).toHaveBeenCalled()
  expect(redirect).toHaveBeenCalledWith('/')
  expect(vi.mocked(deleteSession).mock.invocationCallOrder[0]).toBeLessThan(vi.mocked(redirect).mock.invocationCallOrder[0])
})
