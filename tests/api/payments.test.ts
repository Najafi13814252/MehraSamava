import { beforeEach, expect, it, vi } from 'vitest'
import { POST } from '@/app/api/payments/route'
import { getCurrentUser } from '@/lib/auth/session'
import { getCartItems } from '@/data/cart'
import { createMehraPayment, getMehraPaymentUrl } from '@/lib/payment/mehra'
import { createSepToken, getSepPaymentUrl } from '@/lib/payment/sep'
import { db } from '../support/db'
import { jsonRequest, user } from '../support/fixtures'

vi.mock('@/lib/auth/session', () => ({ getCurrentUser: vi.fn() }))
vi.mock('@/data/cart', () => ({ getCartItems: vi.fn() }))
vi.mock('@/lib/payment/mehra', () => ({ createMehraPayment: vi.fn(), getMehraPaymentUrl: vi.fn() }))
vi.mock('@/lib/payment/sep', () => ({ createSepToken: vi.fn(), getSepPaymentUrl: vi.fn() }))
beforeEach(() => {
  vi.mocked(getCurrentUser).mockReset().mockResolvedValue(user as never)
  vi.mocked(getCartItems).mockReset().mockResolvedValue({ total: 10000, items: [{ bookId: 'book-1', title: 'کتاب', unitPrice: 10000 }] } as never)
  vi.mocked(createMehraPayment).mockReset().mockResolvedValue({ authority: 'auth', fee: 0, feeType: 'Merchant' })
  vi.mocked(createSepToken).mockReset().mockResolvedValue({ token: 'sep-token' })
  vi.mocked(getMehraPaymentUrl).mockReturnValue('https://gateway.test/mehra')
  vi.mocked(getSepPaymentUrl).mockReturnValue('http://localhost:3000/redirect')
  db.order.create.mockResolvedValue({ id: 'order-1', payments: [{ id: 'payment-1' }] })
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
it('requires login and a supported payment method', async () => {
  vi.mocked(getCurrentUser).mockResolvedValueOnce(null)
  expect((await POST(jsonRequest({ method: 'mehra' }))).status).toBe(401)
  expect((await POST(jsonRequest({ method: 'cash' }))).status).toBe(400)
  expect(db.order.create).not.toHaveBeenCalled()
})
it.each([0, 99, 214748365, 100.05])('rejects empty or invalid cart totals %s', async total => {
  vi.mocked(getCartItems).mockResolvedValue({ total, items: total === 0 ? [] : [{ bookId: 'book-1' }] } as never)
  expect((await POST(jsonRequest({ method: 'online' }))).status).toBe(400)
  expect(db.order.create).not.toHaveBeenCalled()
})
it.each(['mehra', 'online'])('creates %s orders in toman and payments in rial using server cart prices', async method => {
  const response = await POST(jsonRequest({ method, amount: 1, userId: 'attacker' }))
  expect(response.status).toBe(200)
  expect(await response.json()).toMatchObject({ success: true, paymentUrl: expect.any(String) })
  expect(db.order.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ userId: user.id, amount: 10000, payments: { create: expect.objectContaining({ amount: 100000, provider: method === 'online' ? 'ONLINE' : 'MEHRA' }) }, items: { create: [{ bookId: 'book-1', title: 'کتاب', unitPrice: 10000, quantity: 1 }] } }) }))
  expect(db.payment.update).toHaveBeenCalledWith({ where: { id: 'payment-1' }, data: { authority: method === 'online' ? 'sep-token' : 'auth' } })
})
it('cancels the order and marks payment failed when token creation fails', async () => {
  vi.mocked(createSepToken).mockRejectedValueOnce(new Error('offline'))
  expect((await POST(jsonRequest({ method: 'online' }))).status).toBe(502)
  expect(db.payment.update).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ status: 'FAILED' }) }))
  expect(db.order.update).toHaveBeenCalledWith({ where: { id: 'order-1' }, data: { status: 'CANCELLED' } })
})
it('caps pending orders and refuses excess requests before contacting a bank', async () => {
  db.order.count.mockResolvedValue(10)
  expect((await POST(jsonRequest({ method: 'mehra' }))).status).toBe(429)
  expect(db.order.create).not.toHaveBeenCalled()
  expect(createMehraPayment).not.toHaveBeenCalled()
  db.order.count.mockResolvedValue(0); db.$queryRaw.mockResolvedValue([{ count: 99, retryAfter: 30 }])
  expect((await POST(jsonRequest({ method: 'mehra' }))).status).toBe(429)
  expect(createMehraPayment).not.toHaveBeenCalled()
})
it('rejects cross-origin payment creation even for an authenticated account', async () => {
  const request = jsonRequest({ method: 'mehra' }); request.headers.set('origin', 'https://attacker.invalid')
  expect((await POST(request)).status).toBe(403)
  expect(db.order.create).not.toHaveBeenCalled()
})
