import { beforeEach, expect, it, vi } from 'vitest'
import { addToCart, removeFromCart } from '@/app/actions/cart'
import { getCurrentUser } from '@/lib/auth/session'
import { db } from '../support/db'
import { user } from '../support/fixtures'
vi.mock('@/lib/auth/session', () => ({ getCurrentUser: vi.fn() }))
beforeEach(() => { vi.mocked(getCurrentUser).mockReset().mockResolvedValue(user as never) })
it('requires login for cart mutations', async () => {
  vi.mocked(getCurrentUser).mockResolvedValue(null)
  expect((await addToCart('book-1')).ok).toBe(false)
  expect((await removeFromCart('book-1')).ok).toBe(false)
  expect(db.cartItem.upsert).not.toHaveBeenCalled()
  expect(db.cartItem.deleteMany).not.toHaveBeenCalled()
})
it('rejects missing and already purchased books', async () => {
  db.book.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 'book-1' })
  expect((await addToCart('book-1')).ok).toBe(false)
  db.orderItem.findFirst.mockResolvedValue({ id: 'owned' })
  expect((await addToCart('book-1')).ok).toBe(false)
  expect(db.cartItem.upsert).not.toHaveBeenCalled()
})
it('adds idempotently and removes only the current user’s item', async () => {
  db.book.findUnique.mockResolvedValue({ id: 'book-1' })
  db.orderItem.findFirst.mockResolvedValue(null)
  expect(await addToCart('book-1')).toEqual({ ok: true })
  expect(db.cartItem.upsert).toHaveBeenCalledWith({ where: { userId_bookId: { userId: user.id, bookId: 'book-1' } }, create: { userId: user.id, bookId: 'book-1' }, update: {} })
  expect(await removeFromCart('book-1')).toEqual({ ok: true })
  expect(db.cartItem.deleteMany).toHaveBeenCalledWith({ where: { userId: user.id, bookId: 'book-1' } })
})
it('requires publication for new purchases and caps the cart', async () => {
  db.book.findUnique.mockResolvedValue(null)
  expect((await addToCart('draft')).ok).toBe(false)
  expect(db.book.findUnique).toHaveBeenCalledWith({ where: { id: 'draft', isPublished: true }, select: { id: true } })
  db.book.findUnique.mockResolvedValue({ id: 'published' }); db.cartItem.count.mockResolvedValue(60)
  expect((await addToCart('published')).ok).toBe(false)
  expect(db.cartItem.upsert).not.toHaveBeenCalled()
})
