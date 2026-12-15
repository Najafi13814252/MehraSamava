import { expect, it, vi } from 'vitest'
import { privateMetadata, publicMetadata, serializeJsonLd, siteUrl } from '@/lib/seo'
import robots from '@/app/robots'
import sitemap from '@/app/sitemap'
import { generateMetadata } from '@/app/library/[bookId]/page'
import { db } from './support/db'

vi.mock('next/server', () => ({ connection: vi.fn().mockResolvedValue(undefined) }))

it('uses the configured origin consistently for canonical, sharing and sitemap URLs', async () => {
  vi.stubEnv('APP_URL', 'https://books.example/')
  const meta = publicMetadata('کتاب صوتی رویان', 'معرفی کتاب', '/library/book-1', '/cover.webp')
  expect(meta.alternates?.canonical).toBe('https://books.example/library/book-1')
  expect(meta.openGraph).toMatchObject({ url: 'https://books.example/library/book-1', images: [{ url: 'https://books.example/cover.webp' }] })
  expect(robots().sitemap).toBe('https://books.example/sitemap.xml')
  db.book.findMany.mockResolvedValue([{ id: 'published-book' }])
  expect(await sitemap()).toEqual([{ url: 'https://books.example/' }, { url: 'https://books.example/library' }, { url: 'https://books.example/library/published-book' }])
  expect(db.book.findMany).toHaveBeenCalledWith({ where: { isPublished: true }, select: { id: true } })
  vi.stubEnv('APP_URL', '')
  expect(siteUrl()).toBe('https://metro.mehracard.ir/')
})
it('excludes private pages for general crawlers and Googlebot', () => {
  expect(privateMetadata('حساب کاربری', 'اطلاعات شخصی').robots).toMatchObject({ index: false, follow: false, googleBot: { index: false, follow: false } })
})
it('escapes script-closing catalog text without altering the decoded structured data', () => {
  const value = { name: '</script><script>alert(1)</script>' }
  const json = serializeJsonLd(value)
  expect(json).not.toContain('<')
  expect(JSON.parse(json)).toEqual(value)
})
it('generates unique Persian book metadata and rejects missing or unpublished books', async () => {
  db.book.findUnique.mockResolvedValue({ id: 'book-1', title: 'رویان', author: 'نویسنده', narrator: 'گوینده', description: 'معرفی کتاب', imageUrl: '/cover.webp' })
  const meta = await generateMetadata({ params: Promise.resolve({ bookId: 'book-1' }) })
  expect(meta.title).toBe('کتاب صوتی رویان؛ معرفی و خرید')
  expect(meta.description).toContain('با صدای گوینده')
  expect(meta.alternates?.canonical).toBe('http://localhost:3000/library/book-1')
  expect(db.book.findUnique).toHaveBeenCalledWith({ where: { id: 'book-1', isPublished: true } })
  db.book.findUnique.mockResolvedValue(null)
  await expect(generateMetadata({ params: Promise.resolve({ bookId: 'missing' }) })).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404')
})

it('describes the published book with the actual discounted rial price and no protected audio URLs', async () => {
  const { default: BookStructuredData } = await import('@/components/seo/book-structured-data')
  db.book.findUnique.mockResolvedValue({ id: 'book-1', title: 'رویان', author: 'نویسنده', narrator: 'گوینده', description: 'معرفی کتاب', imageUrl: '/cover.webp', audioPublishing: 'سماوا', publisher: 'ناشر', durationSec: 90, price: 10000, discount: 20 })
  const script = await BookStructuredData({ params: Promise.resolve({ bookId: 'book-1' }) })
  const data = JSON.parse(script!.props.dangerouslySetInnerHTML.__html)
  expect(data['@graph'][0]).toMatchObject({ '@type': 'Audiobook', duration: 'PT90S', offers: { price: 80000, priceCurrency: 'IRR' } })
  expect(data['@graph'][0]).not.toHaveProperty('contentUrl')
  expect(data['@graph'][1].itemListElement).toHaveLength(3)
  db.book.findUnique.mockResolvedValue(null)
  expect(await BookStructuredData({ params: Promise.resolve({ bookId: 'missing' }) })).toBeNull()
})
