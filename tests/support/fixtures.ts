import { NextRequest } from 'next/server'

export const user = { id: 'user-1', name: 'کاربر تست', mobile: '09123456789', role: 'USER' as const }
export const chapter = { title: 'فصل اول', audioKey: 'audio/test.mp3', audioName: 'test.mp3', duration: 90 }
export const bookInput = {
  title: 'کتاب تست', description: 'توضیحات کامل کتاب تست', author: 'نویسنده', narrator: 'گوینده',
  publisher: 'ناشر', audioPublishing: 'ناشر صوتی', price: 10000, discount: 20, period: 1,
  isPublished: true, imageUrl: '/api/files/images/test.jpg', imageKey: 'images/test.jpg', chapters: [chapter],
}
export const question = { text: 'پرسش اول؟', options: ['الف', 'ب', 'ج', 'د'], correctIndex: 1 }
export const contestInput = {
  bookId: 'book-1', title: 'مسابقه تست', startsAt: new Date('2026-01-01'), endsAt: new Date('2026-02-01'),
  minScore: 1, isActive: true, questions: [question], prizes: [{ title: 'جایزه اول', quantity: 2 }],
}
export const payment = { id: 'payment-1', orderId: 'order-1', amount: 100000, authority: 'token-1', provider: 'ONLINE', status: 'PENDING', refId: null, gatewayRef: null }
export function jsonRequest(body: unknown, path = '/api/test') {
  return new NextRequest(`http://localhost:3000${path}`, { method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json', origin: 'http://localhost:3000' } })
}
export const idParams = { params: Promise.resolve({ id: 'contest-1' }) }
