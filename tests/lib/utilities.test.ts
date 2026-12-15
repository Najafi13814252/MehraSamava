import { expect, it, describe } from 'vitest'
import { normalizeDigits, parsePage, formatChapterDuration, formatTotalDuration, formatDateTime, fa } from '@/lib/format'
import { formatDuration } from '@/lib/audio'
import { getFinalPrice, tomanToRial } from '@/lib/payment/pricing'
import { cn } from '@/lib/cn'

describe('prices', () => {
  it.each([[1000, 20, 800], [999, 25, 749], [1000, -10, 1000], [1000, 150, 0], [0, 0, 0]])('price %s discount %s = %s toman', (price, discount, result) => {
    expect(getFinalPrice({ price, discount })).toBe(result)
    expect(tomanToRial(result)).toBe(result * 10)
  })
})
it('normalizes Persian and Arabic digits without changing surrounding text', () => {
  expect(normalizeDigits('شماره ۰۱۲۳۴۵۶۷۸۹ ٠١٢٣٤٥٦٧٨٩')).toBe('شماره 0123456789 0123456789')
})
it.each([undefined, '', '0', '-2', 'NaN', '2.5', 'Infinity'])('defaults invalid page %s to 1', value => expect(parsePage(value)).toBe(1))
it('formats positive pages and localized numbers and dates', () => {
  expect(parsePage('3')).toBe(3)
  expect(fa(123)).toBe('۱۲۳')
  expect(fa(BigInt(123))).toBe('۱۲۳')
  expect(formatDateTime(null)).toBe('—')
  const date = new Date('2026-12-14T00:00:00Z')
  expect(formatDateTime(date)).toBe(date.toLocaleString('fa-IR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Tehran' }))
})
it('formats chapter, player and total durations at hour boundaries', () => {
  expect(formatChapterDuration(0)).toBe('۰۰:۰۰')
  expect(formatChapterDuration(3903)).toBe('۱:۰۵:۰۳')
  expect(formatDuration(3903)).toBe('1:05:03')
  expect(formatDuration(62)).toBe('01:02')
  expect(formatTotalDuration(0)).toBe('۰ دقیقه')
  expect(formatTotalDuration(3600)).toBe('۱ ساعت')
  expect(formatTotalDuration(3900)).toBe('۱ ساعت و ۵ دقیقه')
})
it('merges conditional and conflicting Tailwind classes', () => expect(cn('p-2', false && 'hidden', 'p-4')).toBe('p-4'))
