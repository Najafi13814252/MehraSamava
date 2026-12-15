import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getCartItems, getCartCount, isInCart } from '@/data/cart'
import { getBooks, getBookById, getAudiobook, getBookChapters } from '@/data/book'
import { getActiveBanners } from '@/data/banner'
import { hasPurchasedBook } from '@/data/order'
import { getContestPageData } from '@/data/contest'
import { getUsers, getUserDetail, getProfileData, getMyLibraryBooks, getMyPayments } from '@/data/users'
import { getPayments, parseStatus } from '@/data/payments'
import * as dashboard from '@/data/dashboard'
import { requireAdmin } from '@/lib/auth/admin'
import { getCurrentUser } from '@/lib/auth/session'
import { assertCanParticipate } from '@/lib/contest'
import { db } from './support/db'
import { user } from './support/fixtures'

vi.mock('@/lib/auth/admin', () => ({ requireAdmin: vi.fn() }))
vi.mock('@/lib/auth/session', () => ({ getCurrentUser: vi.fn() }))
beforeEach(() => {
  vi.mocked(requireAdmin).mockReset().mockResolvedValue(user as never)
  vi.mocked(getCurrentUser).mockReset().mockResolvedValue(user as never)
})
it('excludes already purchased cart books and computes discounted totals', async () => {
  db.cartItem.findMany.mockResolvedValue([
    { bookId: 'owned', book: { price: 500, discount: 0 } },
    { bookId: 'new', book: { id: 'new', title: 'کتاب', price: 1000, discount: 20 } },
  ])
  db.orderItem.findMany.mockResolvedValue([{ bookId: 'owned' }])
  const cart = await getCartItems(user.id)
  expect(cart.total).toBe(800)
  expect(cart.items).toHaveLength(1)
  expect(cart.items[0]).toMatchObject({ bookId: 'new', unitPrice: 800 })
  expect(db.orderItem.findMany).toHaveBeenCalledWith({ where: { order: { userId: user.id, status: 'PAID' } }, select: { bookId: true } })
})
it('scopes cart lookup and ownership to a user', async () => {
  db.cartItem.count.mockResolvedValue(2)
  expect(await getCartCount(user.id)).toBe(2)
  db.cartItem.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 'item' })
  expect(await isInCart(user.id, 'book-1')).toBe(false)
  expect(await isInCart(user.id, 'book-1')).toBe(true)
  db.orderItem.findFirst.mockResolvedValue({ id: 'order-item' })
  expect(await hasPurchasedBook(user.id, 'book-1')).toBe(true)
  expect(db.orderItem.findFirst).toHaveBeenCalledWith({ where: { bookId: 'book-1', order: { userId: user.id, status: 'PAID' } }, select: { id: true } })
})
it('loads catalog, book metadata, ordered chapters and active banners', async () => {
  db.book.findMany.mockResolvedValue([{ id: 'book-1' }])
  db.book.findUnique.mockResolvedValue({ id: 'book-1', title: 'کتاب' })
  db.chapter.findMany.mockResolvedValue([{ id: 'chapter-1' }])
  db.banner.findMany.mockResolvedValue([{ id: 'banner-1' }])
  expect(await getBooks()).toHaveLength(1)
  expect(await getBookById('book-1')).toMatchObject({ id: 'book-1' })
  expect(await getAudiobook('book-1')).toMatchObject({ title: 'کتاب' })
  expect(await getBookChapters('book-1')).toHaveLength(1)
  expect(db.chapter.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { bookId: 'book-1' }, orderBy: { position: 'asc' }, select: { id: true, title: true, duration: true } }))
  expect(await getActiveBanners()).toHaveLength(1)
  expect(db.banner.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { isActive: true } }))
})
describe('contest access', () => {
  it.each(['missing', 'disabled', 'future', 'expired', 'not-owned'])('rejects %s participation', async mode => {
    const now = Date.now()
    db.contest.findUnique.mockResolvedValue(mode === 'missing' ? null : { bookId: 'book-1', isActive: mode !== 'disabled', startsAt: new Date(mode === 'future' ? now + 60000 : now - 60000), endsAt: new Date(mode === 'expired' ? now - 1000 : now + 120000) })
    db.orderItem.findFirst.mockResolvedValue(null)
    await expect(assertCanParticipate(user.id, 'contest-1')).rejects.toThrow()
  })
  it('allows an active contest only when the book is paid', async () => {
    db.contest.findUnique.mockResolvedValue({ bookId: 'book-1', isActive: true, startsAt: new Date(0), endsAt: new Date(Date.now() + 60000) })
    db.orderItem.findFirst.mockResolvedValue({ id: 'owned' })
    await expect(assertCanParticipate(user.id, 'contest-1')).resolves.toMatchObject({ bookId: 'book-1' })
  })
  it.each(['audio', 'questions', null])('returns current contest and entry mode %s without answer keys', async mode => {
    db.contest.findMany.mockResolvedValue([{ id: 'contest-1', startsAt: new Date(0), endsAt: new Date(Date.now() + 60000) }])
    db.contestEntry.findUnique.mockResolvedValue({ voiceUrl: mode === 'audio' ? '/voice' : null, quizAt: mode === 'questions' ? new Date() : null, voiceStatus: 'PENDING' })
    expect((await getContestPageData()).entryMode).toBe(mode)
    const query = db.contest.findMany.mock.calls[0][0]
    expect(query.select.questions.select).not.toHaveProperty('correctIndex')
  })
  it('returns an empty state when no contest is currently running', async () => {
    db.contest.findMany.mockResolvedValue([])
    expect(await getContestPageData()).toEqual({ contest: null, entryMode: null, voiceStatus: null })
  })
})
describe('profile and user records', () => {
  it('does not query private data for logged out users', async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null)
    for (const load of [getProfileData, getMyLibraryBooks, getMyPayments]) expect(await load()).toBeNull()
    expect(db.book.findMany).not.toHaveBeenCalled()
    expect(db.payment.findMany).not.toHaveBeenCalled()
    expect(db.winner.findMany).not.toHaveBeenCalled()
  })
  it('scopes payments, library and prizes to the current user', async () => {
    db.winner.findMany.mockResolvedValue([])
    expect(await getProfileData()).toEqual({ user, winners: [] })
    await getMyLibraryBooks(); await getMyPayments()
    expect(db.book.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { orderItems: { some: { order: { userId: user.id, status: 'PAID' } } } } }))
    expect(db.payment.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { order: { userId: user.id } } }))
    expect(db.winner.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: user.id } }))
  })
  it('paginates and filters admin user and payment lists', async () => {
    db.user.count.mockResolvedValue(21); db.user.findMany.mockResolvedValue([])
    expect((await getUsers({ q: 'نام', page: 2 })).totalPages).toBe(2)
    expect(db.user.findMany).toHaveBeenCalledWith(expect.objectContaining({ skip: 20, take: 20, where: { OR: [{ name: { contains: 'نام', mode: 'insensitive' } }, { mobile: { contains: 'نام' } }] } }))
    db.payment.count.mockResolvedValue(0); db.payment.findMany.mockResolvedValue([])
    expect((await getPayments({ q: '123', page: 1, status: 'UNKNOWN' })).totalPages).toBe(1)
    expect(db.payment.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ status: 'UNKNOWN', OR: expect.arrayContaining([{ refId: BigInt(123) }]) }) }))
    await getUserDetail(user.id)
    expect(db.user.findUnique).toHaveBeenCalledWith(expect.objectContaining({ where: { id: user.id } }))
    expect(parseStatus('PAID')).toBe('PAID'); expect(parseStatus('paid')).toBeUndefined()
  })
})
describe('dashboard', () => {
  it('uses zero for empty aggregate results', async () => {
    db.user.count.mockResolvedValue(0)
    db.order.aggregate.mockResolvedValue({ _sum: { amount: null }, _count: 0 })
    db.orderItem.aggregate.mockResolvedValue({ _sum: { quantity: null } })
    db.contest.count.mockResolvedValue(0)
    expect(await dashboard.getStats()).toEqual({ users: 0, newUsers: 0, revenue: 0, paidOrders: 0, booksSold: 0, activeContests: 0 })
  })
  it('flags ended contests that still have undrawn prizes', async () => {
    db.payment.count.mockResolvedValue(2); db.contestEntry.count.mockResolvedValue(3)
    db.contest.findMany.mockResolvedValue([{ id: 'undrawn', prizes: [{ quantity: 2 }], _count: { winners: 1 } }, { id: 'complete', prizes: [{ quantity: 1 }], _count: { winners: 1 } }])
    expect(await dashboard.getAttention()).toMatchObject({ unknownPayments: 2, pendingVoices: 3, undrawn: [{ id: 'undrawn' }] })
  })
  it('groups revenue by Tehran calendar day and fills empty days', async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date('2026-12-14T01:00:00Z'))
    db.order.findMany.mockResolvedValue([{ paidAt: new Date('2026-12-13T21:00:00Z'), amount: 100 }, { paidAt: new Date('2026-12-14T00:00:00Z'), amount: 200 }])
    expect(await dashboard.getSalesSeries(2)).toEqual([{ label: expect.any(String), amount: 0, count: 0 }, { label: expect.any(String), amount: 300, count: 2 }])
  })
  it('preserves top seller ranking and omits missing books', async () => {
    db.orderItem.groupBy.mockResolvedValue([{ bookId: 'b', _sum: { quantity: 5 } }, { bookId: 'a', _sum: { quantity: 2 } }, { bookId: 'gone', _sum: { quantity: 1 } }])
    db.book.findMany.mockResolvedValue([{ id: 'a' }, { id: 'b' }])
    expect(await dashboard.getTopBooks()).toEqual([{ id: 'b', sold: 5 }, { id: 'a', sold: 2 }])
  })
  it('loads paginated admin books and contests, edit forms, entries and draw data', async () => {
    db.book.count.mockResolvedValue(21); db.book.findMany.mockResolvedValue([{ id: 'book-1' }])
    expect(await dashboard.getBooksInDashboard({ page: 2 })).toMatchObject({ total: 21, totalPages: 2 })
    expect(db.book.findMany).toHaveBeenCalledWith(expect.objectContaining({ skip: 20, take: 20 }))
    db.contest.count.mockResolvedValue(0); db.contest.findMany.mockResolvedValue([])
    expect(await dashboard.getContests({ page: 1 })).toMatchObject({ total: 0, totalPages: 1, contests: [] })
    db.book.findUnique.mockResolvedValue({ id: 'book-1' })
    expect(await dashboard.getEditedUser('book-1')).toEqual({ id: 'book-1' })
    db.contest.findUnique.mockResolvedValue({ id: 'contest-1', minScore: 2, endsAt: new Date(0) })
    db.contestEntry.count.mockResolvedValue(3)
    expect(await dashboard.getEditedContest('contest-1')).toMatchObject({ quizCount: 3, books: [{ id: 'book-1' }] })
    expect(await dashboard.getNewContest()).toEqual([{ id: 'book-1' }])
    db.contestEntry.findMany.mockResolvedValue([{ id: 'entry-1' }])
    expect(await dashboard.getEntries('contest-1')).toMatchObject({ entries: [{ id: 'entry-1' }] })
    expect(await dashboard.getDraw('contest-1')).toMatchObject({ entries: 3, eligible: 3, ended: true })
    await dashboard.getRecentOrders()
    expect(db.order.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { status: 'PAID' }, take: 6, orderBy: { paidAt: 'desc' } }))
  })
  it('requires admin for every dashboard data loader', async () => {
    vi.mocked(requireAdmin).mockRejectedValue(new Error('forbidden'))
    const operations = [() => dashboard.getStats(), () => dashboard.getAttention(), () => dashboard.getSalesSeries(), () => dashboard.getTopBooks(), () => dashboard.getRecentOrders(), () => dashboard.getBooksInDashboard({ page: 1 }), () => dashboard.getContests({ page: 1 }), () => dashboard.getEditedUser('b'), () => dashboard.getEditedContest('c'), () => dashboard.getNewContest(), () => dashboard.getEntries('c'), () => dashboard.getDraw('c'), () => getUsers({ q: '', page: 1 }), () => getUserDetail('u'), () => getPayments({ q: '', page: 1 })]
    for (const load of operations) await expect(load()).rejects.toThrow('forbidden')
    expect(db.user.count).not.toHaveBeenCalled()
    expect(db.payment.findMany).not.toHaveBeenCalled()
  })
})
it('filters draft books at catalog, detail and checkout queries and rereads prices each time', async () => {
  db.book.findMany.mockResolvedValue([]); db.book.findUnique.mockResolvedValue(null)
  await getBooks(); await getBookById('draft')
  expect(db.book.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { isPublished: true } }))
  expect(db.book.findUnique).toHaveBeenCalledWith({ where: { id: 'draft', isPublished: true } })
  db.orderItem.findMany.mockResolvedValue([])
  db.cartItem.findMany.mockResolvedValueOnce([{ bookId: 'b', book: { price: 1000, discount: 0 } }]).mockResolvedValueOnce([{ bookId: 'b', book: { price: 2000, discount: 0 } }])
  expect((await getCartItems(user.id)).total).toBe(1000)
  expect((await getCartItems(user.id)).total).toBe(2000)
  expect(db.cartItem.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: user.id, book: { isPublished: true } } }))
})
