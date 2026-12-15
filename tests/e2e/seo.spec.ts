import { expect, test } from '@playwright/test'

test('login has Persian metadata and excludes general crawlers and Googlebot', async ({ page }) => {
    await page.goto('/login')
    await expect(page).toHaveTitle('ورود و ثبت‌نام | خط صوتی')
    await expect(page.locator('html')).toHaveAttribute('lang', 'fa')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
    await expect(page.locator('meta[name="googlebot"]')).toHaveAttribute('content', 'noindex, nofollow')
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'ورود و ثبت‌نام')
})

test('robots advertises the sitemap and leaves public catalog pages crawlable', async ({ request }) => {
    const response = await request.get('/robots.txt')
    expect(response.status()).toBe(200)
    const body = await response.text()
    expect(body).toContain('Allow: /')
    expect(body).toMatch(/Sitemap: https?:\/\/[^\s]+\/sitemap.xml/)
    expect(body).not.toContain('Disallow: /library')
})

test('social preview and app icon are available without authentication', async ({ request }) => {
    for (const path of ['/social-card.png', '/apple-icon.png']) {
        const response = await request.get(path)
        expect(response.status()).toBe(200)
        expect(response.headers()['content-type']).toContain('image/png')
    }
})
