// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import userEvent from '@testing-library/user-event'
import Sidebar from '@/app/(dashboard)/_components/sidebar'
import Pagination from '@/app/(dashboard)/_components/pagination'
import BannerForm from '@/app/(dashboard)/admin-panel/banners/_components/banner-form'
import JalaliDateTimePicker from '@/components/custom/jalali-datetime-picker'
import { createBanner } from '@/app/actions/banners'
import { uploadFile } from '@/lib/upload-client'
const { route } = vi.hoisted(() => ({ route: { pathname: '/admin-panel' } }))
vi.mock('next/navigation', () => ({ usePathname: () => route.pathname }))
vi.mock('@/app/actions/banners', () => ({ createBanner: vi.fn() }))
vi.mock('@/lib/upload-client', () => ({ uploadFile: vi.fn() }))
afterEach(cleanup)
beforeEach(() => { route.pathname = '/admin-panel' })
it('opens and closes the mobile admin menu with Escape and on route changes', async () => {
  const user = userEvent.setup(); const { rerender } = render(<Sidebar adminName="مدیر" />)
  const open = screen.getByRole('button', { name: 'باز کردن منوی مدیریت' })
  expect(open).toHaveAttribute('aria-expanded', 'false')
  await user.click(open)
  expect(open).toHaveAttribute('aria-expanded', 'true')
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(open).toHaveAttribute('aria-expanded', 'false')
  await user.click(open)
  route.pathname = '/admin-panel/books'; rerender(<Sidebar adminName="مدیر" />)
  expect(open).toHaveAttribute('aria-expanded', 'false')
  await user.click(open)
  expect(open).toHaveAttribute('aria-expanded', 'true')
})
it('preserves search/status filters when changing admin list pages', () => {
  render(<Pagination page={2} totalPages={3} basePath="/admin-panel/payments" params={{ q: '123', status: 'PAID' }} />)
  expect(screen.getByRole('link', { name: 'بعدی' })).toHaveAttribute('href', '/admin-panel/payments?q=123&status=PAID&page=3')
  expect(screen.getByRole('link', { name: 'قبلی' })).toHaveAttribute('href', '/admin-panel/payments?q=123&status=PAID&page=1')
})
it('does not offer previous/next links past pagination boundaries', () => {
  const { rerender } = render(<Pagination page={1} totalPages={2} basePath="/list" params={{}} />)
  expect(screen.queryByRole('link', { name: 'قبلی' })).not.toBeInTheDocument()
  rerender(<Pagination page={2} totalPages={2} basePath="/list" params={{}} />)
  expect(screen.queryByRole('link', { name: 'بعدی' })).not.toBeInTheDocument()
  rerender(<Pagination page={1} totalPages={1} basePath="/list" params={{}} />)
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
})
it('requires a banner title and uploaded image before saving', async () => {
  render(<BannerForm />)
  await userEvent.click(screen.getByRole('button', { name: 'ثبت بنر' }))
  expect(screen.getByRole('alert')).toHaveTextContent('عنوان')
  await userEvent.type(screen.getByPlaceholderText('عنوان بنر'), 'بنر تست')
  await userEvent.click(screen.getByRole('button', { name: 'ثبت بنر' }))
  expect(screen.getByRole('alert')).toHaveTextContent('تصویر')
  expect(createBanner).not.toHaveBeenCalled()
})
it('uploads a banner then saves it and resets the form', async () => {
  vi.mocked(uploadFile).mockResolvedValue({ url: '/api/files/images/test.jpg', key: 'images/test.jpg', name: 'test.jpg' })
  vi.mocked(createBanner).mockResolvedValue({ ok: true })
  render(<BannerForm />)
  await userEvent.upload(screen.getByLabelText('انتخاب تصویر بنر'), new File(['image'], 'test.jpg', { type: 'image/jpeg' }))
  expect(await screen.findByAltText('پیش‌نمایش بنر')).toBeInTheDocument()
  await userEvent.type(screen.getByPlaceholderText('عنوان بنر'), 'بنر تست')
  await userEvent.click(screen.getByRole('button', { name: 'ثبت بنر' }))
  await waitFor(() => expect(screen.getByPlaceholderText('عنوان بنر')).toHaveValue(''))
  expect(createBanner).toHaveBeenCalledWith({ title: 'بنر تست', link: '', imageUrl: '/api/files/images/test.jpg', imageKey: 'images/test.jpg' })
})
it('renders a stable server placeholder and the Jalali calendar on the client', () => {
  const props = { value: '', onChange: vi.fn(), placeholder: 'تاریخ مسابقه' }
  expect(renderToString(<JalaliDateTimePicker {...props} />)).toContain('readOnly')
  render(<JalaliDateTimePicker {...props} />)
  expect(screen.getByPlaceholderText('تاریخ مسابقه')).toBeInTheDocument()
})
