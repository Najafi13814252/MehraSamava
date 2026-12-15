// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BookForm from '@/app/(dashboard)/admin-panel/books/_components/book-form'
import ContestForm from '@/app/(dashboard)/admin-panel/contests/_components/contest-form'
import DrawPrize from '@/app/(dashboard)/admin-panel/contests/[id]/draw/_components/draw-prize'
import VerifyButton from '@/app/(dashboard)/admin-panel/payments/_components/verify-button'
import { saveBook } from '@/app/actions/books'
import { saveContest, runDraw } from '@/app/actions/contest'
import { reverifyPayment } from '@/app/actions/payments'
import { bookInput, contestInput } from '../support/fixtures'
const { router } = vi.hoisted(() => ({ router: { push: vi.fn(), refresh: vi.fn(), back: vi.fn() } }))
vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('@/app/actions/books', () => ({ saveBook: vi.fn() }))
vi.mock('@/app/actions/contest', () => ({ saveContest: vi.fn(), runDraw: vi.fn(), removeWinner: vi.fn() }))
vi.mock('@/app/actions/payments', () => ({ reverifyPayment: vi.fn() }))
afterEach(cleanup)
const initialContest = { ...contestInput, description: '', startsAt: contestInput.startsAt.toISOString(), endsAt: contestInput.endsAt.toISOString() }
it('saves edited book data and navigates only after success', async () => {
  vi.mocked(saveBook).mockResolvedValue({ ok: true })
  render(<BookForm initial={bookInput} bookId="book-1" />)
  const title = screen.getByDisplayValue(bookInput.title)
  await userEvent.clear(title)
  await userEvent.type(title, 'نام تازه')
  await userEvent.click(screen.getByRole('button', { name: 'ذخیره' }))
  await waitFor(() => expect(router.push).toHaveBeenCalledWith('/admin-panel/books'))
  expect(saveBook).toHaveBeenCalledWith(expect.objectContaining({ title: 'نام تازه' }), 'book-1')
})
it('displays book validation errors returned by the server', async () => {
  vi.mocked(saveBook).mockResolvedValue({ ok: false, message: 'فصل لازم است' })
  render(<BookForm initial={bookInput} />)
  await userEvent.click(screen.getByRole('button', { name: 'ذخیره' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('فصل لازم است')
  expect(router.push).not.toHaveBeenCalled()
})
it('locks existing contest questions but keeps prizes editable and saves ISO dates', async () => {
  vi.mocked(saveContest).mockResolvedValue({ ok: true })
  render(<ContestForm initial={initialContest} books={[{ id: 'book-1', title: 'کتاب' }]} contestId="contest-1" questionsLocked />)
  expect(screen.getByPlaceholderText('متن سؤال')).toBeDisabled()
  expect(screen.queryByRole('button', { name: 'افزودن سؤال' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'افزودن جایزه' })).toBeEnabled()
  await userEvent.click(screen.getByRole('button', { name: 'ذخیره' }))
  await waitFor(() => expect(router.push).toHaveBeenCalledWith('/admin-panel/contests'))
  expect(saveContest).toHaveBeenCalledWith(expect.objectContaining({ startsAt: '2026-01-01T00:00:00.000Z', endsAt: '2026-02-01T00:00:00.000Z' }), 'contest-1')
})
it('can add a contest question and displays server validation errors', async () => {
  vi.mocked(saveContest).mockResolvedValue({ ok: false, message: 'جایزه لازم است' })
  render(<ContestForm initial={initialContest} books={[]} />)
  await userEvent.click(screen.getByRole('button', { name: 'افزودن سؤال' }))
  expect(screen.getAllByPlaceholderText('متن سؤال')).toHaveLength(2)
  await userEvent.click(screen.getByRole('button', { name: 'ذخیره' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('جایزه لازم است')
  expect(router.push).not.toHaveBeenCalled()
})
it('requires confirmation before drawing and displays the result', async () => {
  vi.stubGlobal('confirm', vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true))
  vi.mocked(runDraw).mockResolvedValue({ ok: true, message: 'برنده انتخاب شد' })
  render(<DrawPrize contestId="contest-1" prize={{ id: 'prize-1', title: 'جایزه', quantity: 1 }} winners={[]} canDraw />)
  const button = screen.getByRole('button', { name: 'اجرای قرعه‌کشی' })
  await userEvent.click(button)
  expect(runDraw).not.toHaveBeenCalled()
  await userEvent.click(button)
  expect(await screen.findByRole('status')).toHaveTextContent('برنده انتخاب شد')
  expect(runDraw).toHaveBeenCalledWith('contest-1', 'prize-1')
})
it('disables drawing when it is too early or all prizes are awarded', () => {
  const props = { contestId: 'contest-1', prize: { id: 'p', title: 'جایزه', quantity: 1 }, winners: [] }
  const { rerender } = render(<DrawPrize {...props} canDraw={false} />)
  expect(screen.getByRole('button', { name: 'اجرای قرعه‌کشی' })).toBeDisabled()
  rerender(<DrawPrize {...props} canDraw winners={[{ id: 'w', name: 'برنده', mobile: '09123456789' }]} />)
  expect(screen.getByRole('button', { name: 'اجرای قرعه‌کشی' })).toBeDisabled()
})
it('shows payment verification results to the admin', async () => {
  vi.mocked(reverifyPayment).mockResolvedValue({ ok: true, message: 'پرداخت تأیید شد' })
  render(<VerifyButton id="payment-1" />)
  await userEvent.click(screen.getByRole('button', { name: 'استعلام مجدد' }))
  expect(await screen.findByRole('status')).toHaveTextContent('پرداخت تأیید شد')
  expect(reverifyPayment).toHaveBeenCalledWith('payment-1')
})
