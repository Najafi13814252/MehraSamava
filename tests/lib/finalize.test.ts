import { expect, it } from 'vitest'
import { markOrderPaid } from '@/lib/payment/finalize'
import type { Prisma } from '@/generated/prisma/client'
import { db } from '../support/db'

it('marks an order paid and removes only its purchased books from that user’s cart', async () => {
  db.order.update.mockResolvedValue({ userId: 'user-1', items: [{ bookId: 'book-1' }, { bookId: 'book-2' }] })
  const paidAt = new Date()
  await markOrderPaid(db as unknown as Prisma.TransactionClient, 'order-1', paidAt)
  expect(db.order.update).toHaveBeenCalledWith({ where: { id: 'order-1' }, data: { status: 'PAID', paidAt }, select: { userId: true, items: { select: { bookId: true } } } })
  expect(db.cartItem.deleteMany).toHaveBeenCalledWith({ where: { userId: 'user-1', bookId: { in: ['book-1', 'book-2'] } } })
})
