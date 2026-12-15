import { beforeEach, expect, it, vi } from 'vitest'
import { POST as quiz } from '@/app/api/contests/[id]/quiz/route'
import { POST as voice } from '@/app/api/contests/[id]/voice/route'
import { getCurrentUser } from '@/lib/auth/session'
import { assertCanParticipate } from '@/lib/contest'
import { saveUpload, deleteUploads, UploadError } from '@/lib/storage'
import { db } from '../support/db'
import { jsonRequest, user, idParams } from '../support/fixtures'
import { NextRequest } from 'next/server'

vi.mock('@/lib/auth/session', () => ({ getCurrentUser: vi.fn() }))
vi.mock('@/lib/contest', () => ({ assertCanParticipate: vi.fn() }))
vi.mock('@/lib/storage', () => ({ saveUpload: vi.fn(), deleteUploads: vi.fn(), UploadError: class UploadError extends Error {} }))
beforeEach(() => {
  vi.mocked(getCurrentUser).mockReset().mockResolvedValue(user as never)
  vi.mocked(assertCanParticipate).mockReset().mockResolvedValue({ id: 'contest-1' } as never)
  vi.mocked(saveUpload).mockReset().mockResolvedValue({ key: 'voice/new.mp3', url: '/api/files/voice/new.mp3', name: 'new.mp3' })
  vi.mocked(deleteUploads).mockReset().mockResolvedValue(undefined)
  vi.spyOn(console, 'error').mockImplementation(() => {})
  db.question.findMany.mockResolvedValue([{ id: 'q1', correctIndex: 0 }, { id: 'q2', correctIndex: 1 }])
})
it('requires login for both quiz and voice submission', async () => {
  vi.mocked(getCurrentUser).mockResolvedValue(null)
  expect((await quiz(jsonRequest({}), idParams)).status).toBe(401)
  expect((await voice(jsonRequest({}), idParams)).status).toBe(401)
})
it.each([{ answers: { q1: 0 } }, { answers: { q1: 0, foreign: 1 } }, { answers: { q1: 0, q2: 1, foreign: 0 } }, { answers: { q1: 4, q2: 1 } }])('rejects missing, extra and invalid quiz answers %j', async body => {
  expect((await quiz(jsonRequest(body), idParams)).status).toBe(400)
  expect(db.contestEntry.create).not.toHaveBeenCalled()
})
it('rejects malformed quiz JSON', async () => {
  expect((await quiz(new NextRequest('http://localhost/quiz', { method: 'POST', body: '{', headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' } }), idParams)).status).toBe(400)
})
it('computes score server side and saves the submission once', async () => {
  db.contestEntry.findUnique.mockResolvedValue(null)
  expect((await quiz(jsonRequest({ answers: { q1: 0, q2: 3 }, score: 999 }), idParams)).status).toBe(200)
  expect(db.contestEntry.create).toHaveBeenCalledWith({ data: { contestId: 'contest-1', userId: user.id, answers: { q1: 0, q2: 3 }, score: 1, quizAt: expect.any(Date) } })
  expect(db.$transaction).toHaveBeenCalledWith(expect.any(Function), { isolationLevel: 'Serializable' })
})
it.each([{ quizAt: new Date() }, { voiceUrl: '/old-voice' }])('prevents a second quiz or changing participation mode %j', async existing => {
  db.contestEntry.findUnique.mockResolvedValue(existing)
  expect((await quiz(jsonRequest({ answers: { q1: 0, q2: 1 } }), idParams)).status).toBe(403)
  expect(db.contestEntry.create).not.toHaveBeenCalled()
})
function voiceRequest() {
  const form = new FormData(); form.set('file', new File(['voice'], 'test.mp3', { type: 'audio/mpeg' }))
  return new NextRequest('http://localhost/voice', { method: 'POST', body: form, headers: { origin: 'http://localhost:3000' } })
}
it('rejects voice submissions when contest access fails or the request is too large', async () => {
  vi.mocked(assertCanParticipate).mockRejectedValueOnce(new Error('کتاب را بخرید'))
  expect((await voice(voiceRequest(), idParams)).status).toBe(403)
  const request = voiceRequest(); request.headers.set('content-length', String(22 * 1024 * 1024))
  expect((await voice(request, idParams)).status).toBe(413)
  expect(saveUpload).not.toHaveBeenCalled()
})
it.each([{ quizAt: new Date() }, { winner: { id: 'winner' } }])('does not upload a voice when entry is locked %j', async existing => {
  db.contestEntry.findUnique.mockResolvedValue(existing)
  expect((await voice(voiceRequest(), idParams)).status).toBe(409)
  expect(saveUpload).not.toHaveBeenCalled()
})
it('creates a pending voice entry', async () => {
  db.contestEntry.findUnique.mockResolvedValue(null)
  expect((await voice(voiceRequest(), idParams)).status).toBe(200)
  expect(db.contestEntry.create).toHaveBeenCalledWith({ data: expect.objectContaining({ contestId: 'contest-1', userId: user.id, voiceKey: 'voice/new.mp3', voiceStatus: 'PENDING' }) })
})
it('replaces a voice then deletes the old asset after successful commit', async () => {
  db.contestEntry.findUnique.mockResolvedValue({ id: 'entry-1', voiceKey: 'voice/old.mp3' })
  expect((await voice(voiceRequest(), idParams)).status).toBe(200)
  expect(deleteUploads).toHaveBeenCalledWith(['voice/old.mp3'])
  expect(db.$transaction.mock.invocationCallOrder[0]).toBeLessThan(vi.mocked(deleteUploads).mock.invocationCallOrder[0])
})
it('cleans up the new upload if a concurrent quiz locks the entry', async () => {
  db.contestEntry.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({ quizAt: new Date() })
  expect((await voice(voiceRequest(), idParams)).status).toBe(409)
  expect(deleteUploads).toHaveBeenCalledWith(['voice/new.mp3'])
  expect(db.contestEntry.create).not.toHaveBeenCalled()
})
it('reports invalid voice files', async () => {
  vi.mocked(saveUpload).mockRejectedValue(new UploadError('فرمت نامعتبر'))
  expect((await voice(voiceRequest(), idParams)).status).toBe(400)
})
it('checks contest eligibility again after uploading and cleans the new file when the deadline passed', async () => {
  vi.mocked(assertCanParticipate).mockResolvedValueOnce({ id: 'contest-1' } as never).mockRejectedValueOnce(new Error('این مسابقه فعال نیست.'))
  expect((await voice(voiceRequest(), idParams)).status).toBe(409)
  expect(deleteUploads).toHaveBeenCalledWith(['voice/new.mp3'])
  expect(db.contestEntry.create).not.toHaveBeenCalled()
})
it('rechecks quiz eligibility inside the transaction before accepting answers', async () => {
  vi.mocked(assertCanParticipate).mockResolvedValueOnce({ id: 'contest-1' } as never).mockRejectedValueOnce(new Error('این مسابقه فعال نیست.'))
  expect((await quiz(jsonRequest({ answers: { q1: 0, q2: 1 } }), idParams)).status).toBe(403)
  expect(db.contestEntry.create).not.toHaveBeenCalled()
})
it('deletes the old voice key actually replaced inside the transaction', async () => {
  db.contestEntry.findUnique.mockResolvedValueOnce({ id: 'entry-1', voiceKey: 'voice/stale.mp3' }).mockResolvedValueOnce({ id: 'entry-1', voiceKey: 'voice/current.mp3' })
  expect((await voice(voiceRequest(), idParams)).status).toBe(200)
  expect(deleteUploads).toHaveBeenCalledWith(['voice/current.mp3'])
  expect(deleteUploads).not.toHaveBeenCalledWith(['voice/stale.mp3'])
})
