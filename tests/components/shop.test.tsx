// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '@/components/ui/button'
import AddToCartButton from '@/app/library/_components/add-to-cart-button'
import RemoveButton from '@/app/cart/_components/remove-button'
import CheckoutForm from '@/app/checkout/_components/checkout-form'
import { addToCart, removeFromCart } from '@/app/actions/cart'

const { push } = vi.hoisted(() => ({ push: vi.fn() }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))
vi.mock('@/app/actions/cart', () => ({ addToCart: vi.fn(), removeFromCart: vi.fn() }))
afterEach(cleanup)
it('supports native button props, disabled state and click handling', async () => {
  const click = vi.fn(); const user = userEvent.setup()
  const { rerender } = render(<Button onClick={click}>تأیید</Button>)
  await user.click(screen.getByRole('button', { name: 'تأیید' }))
  expect(click).toHaveBeenCalledTimes(1)
  rerender(<Button disabled onClick={click}>تأیید</Button>)
  await user.click(screen.getByRole('button'))
  expect(click).toHaveBeenCalledTimes(1)
})
it('adds the selected book then navigates to the cart', async () => {
  vi.mocked(addToCart).mockResolvedValueOnce({ ok: true })
  render(<AddToCartButton bookId="book-1" />)
  await userEvent.click(screen.getByRole('button', { name: 'افزودن به سبد' }))
  await waitFor(() => expect(push).toHaveBeenCalledWith('/cart'))
  expect(addToCart).toHaveBeenCalledWith('book-1')
})
it('shows add-to-cart failures without navigating', async () => {
  vi.mocked(addToCart).mockResolvedValueOnce({ ok: false, message: 'قبلاً خریده‌اید' })
  render(<AddToCartButton bookId="book-1" />)
  await userEvent.click(screen.getByRole('button'))
  expect(await screen.findByRole('alert')).toHaveTextContent('قبلاً خریده‌اید')
  expect(push).not.toHaveBeenCalled()
})
it('removes the selected book', async () => {
  vi.mocked(removeFromCart).mockResolvedValueOnce({ ok: true })
  render(<RemoveButton bookId="book-1" />)
  await userEvent.click(screen.getByRole('button', { name: 'حذف از سبد خرید' }))
  expect(removeFromCart).toHaveBeenCalledWith('book-1')
})
it.each(['mehra', 'online'])('requires a method and submits %s with no client supplied price', async method => {
  vi.mocked(fetch).mockResolvedValueOnce(Response.json({ message: 'درگاه در دسترس نیست' }, { status: 502 }))
  const user = userEvent.setup()
  render(<CheckoutForm />)
  const confirm = screen.getByRole('button', { name: 'پرداخت و دریافت کتاب' })
  expect(confirm).toBeDisabled()
  await user.click(screen.getByRole('radio', { name: method === 'mehra' ? /پرداخت با مهراکارت/ : /پرداخت آنلاین/ }))
  expect(confirm).toBeEnabled()
  await user.click(confirm)
  expect(fetch).toHaveBeenCalledWith('/api/payments', expect.objectContaining({ body: JSON.stringify({ method }) }))
  expect(await screen.findByRole('alert')).toHaveTextContent('درگاه در دسترس نیست')
  expect(confirm).toBeEnabled()
})
