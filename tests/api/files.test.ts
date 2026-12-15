import { beforeEach, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { GET as files } from '@/app/api/files/[...path]/route'
import { GET as stream } from '@/app/api/chapters/[id]/stream/route'
import { POST as upload } from '@/app/api/upload/route'
import { getCurrentUser } from '@/lib/auth/session'
import { fileResponse } from '@/lib/file-response'
import { saveUpload, resolveKey } from '@/lib/storage'
import { db } from '../support/db'
import { user } from '../support/fixtures'

vi.mock('@/lib/auth/session', () => ({ getCurrentUser: vi.fn() }))
vi.mock('@/lib/file-response', () => ({ fileResponse: vi.fn() }))
vi.mock('@/lib/storage', async importOriginal => ({ ...await importOriginal<typeof import('@/lib/storage')>(), saveUpload: vi.fn(), resolveKey: vi.fn() }))
const request = () => new NextRequest('http://localhost/file')
const params = { params: Promise.resolve({ id: 'chapter-1' }) }
const paths = (path: string[]) => ({ params: Promise.resolve({ path }) })
beforeEach(() => {
  vi.mocked(getCurrentUser).mockReset().mockResolvedValue(user as never)
  vi.mocked(fileResponse).mockReset().mockResolvedValue(new Response('file') as never)
  vi.mocked(resolveKey).mockReset().mockReturnValue('/tmp/test.mp3')
  vi.mocked(saveUpload).mockReset().mockResolvedValue({ url: '/image', key: 'images/test.jpg', name: 'test.jpg' })
})
it('serves public images but restricts raw audio and voice files to admins', async () => {
  expect((await files(request(), paths(['images', 'test.jpg']))).status).toBe(200)
  expect((await files(request(), paths(['audio', 'test.mp3']))).status).toBe(403)
  vi.mocked(getCurrentUser).mockResolvedValue({ ...user, role: 'ADMIN' } as never)
  expect((await files(request(), paths(['voice', 'test.mp3']))).status).toBe(200)
  expect(fileResponse).toHaveBeenLastCalledWith(expect.any(Request), '/tmp/test.mp3', 'private, no-store')
  expect((await files(request(), paths(['images', '..', 'secret']))).status).toBe(404)
})
it('requires login and ownership for chapter streaming', async () => {
  vi.mocked(getCurrentUser).mockResolvedValueOnce(null)
  expect((await stream(request(), params)).status).toBe(401)
  db.chapter.findUnique.mockResolvedValueOnce(null).mockResolvedValue({ bookId: 'book-1', audioKey: 'audio/test.mp3' })
  expect((await stream(request(), params)).status).toBe(404)
  db.orderItem.findFirst.mockResolvedValue(null)
  expect((await stream(request(), params)).status).toBe(403)
  expect(fileResponse).not.toHaveBeenCalled()
  db.orderItem.findFirst.mockResolvedValue({ id: 'owned' })
  expect((await stream(request(), params)).status).toBe(200)
  expect(db.orderItem.findFirst).toHaveBeenCalledWith({ where: { bookId: 'book-1', order: { userId: user.id, status: 'PAID' } }, select: { id: true } })
})
it('lets admins stream but rejects invalid audio paths', async () => {
  vi.mocked(getCurrentUser).mockResolvedValue({ ...user, role: 'ADMIN' } as never)
  db.chapter.findUnique.mockResolvedValue({ bookId: 'book-1', audioKey: 'audio/test.mp3' })
  expect((await stream(request(), params)).status).toBe(200)
  expect(db.orderItem.findFirst).not.toHaveBeenCalled()
  vi.mocked(resolveKey).mockReturnValue(null)
  expect((await stream(request(), params)).status).toBe(404)
})
function uploadRequest(kind = 'images') {
  const form = new FormData(); form.set('kind', kind); form.set('file', new File(['x'], 'test.jpg', { type: 'image/jpeg' }))
  return new NextRequest('http://localhost/upload', { method: 'POST', body: form, headers: { origin: 'http://localhost:3000' } })
}
it('requires admin rights to upload', async () => {
  vi.mocked(getCurrentUser).mockResolvedValueOnce(null)
  expect((await upload(uploadRequest())).status).toBe(401)
  expect((await upload(uploadRequest())).status).toBe(403)
  expect(saveUpload).not.toHaveBeenCalled()
})
it('validates upload size and kind and accepts admin image uploads', async () => {
  vi.mocked(getCurrentUser).mockResolvedValue({ ...user, role: 'ADMIN' } as never)
  expect((await upload(uploadRequest('voice'))).status).toBe(400)
  expect((await upload(uploadRequest('unknown'))).status).toBe(400)
  const oversized = uploadRequest(); oversized.headers.set('content-length', String(302 * 1024 * 1024))
  expect((await upload(oversized)).status).toBe(413)
  const response = await upload(uploadRequest())
  expect(response.status).toBe(200)
  expect(await response.json()).toMatchObject({ success: true, key: 'images/test.jpg' })
})
