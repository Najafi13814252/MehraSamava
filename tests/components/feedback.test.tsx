// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import EmptyState from '@/components/feedback/empty-state'
import PageLoading from '@/components/feedback/page-loading'
import RouteError from '@/components/feedback/route-error'
import BookTile from '@/components/book-tile'
import ResumeListening from '@/components/resume-listening'
import SiteFooter from '@/components/site-footer'
import { parseProgress, readProgress, saveProgress } from '@/lib/listening-progress'
import { safeReturnTo, loginHref } from '@/lib/navigation'

afterEach(() => { cleanup(); localStorage.clear() })

it('offers an actionable empty state and an announced loading state', () => {
 const { rerender } = render(<EmptyState title="سبد خالی است" description="یک کتاب انتخاب کنید" href="/library" action="انتخاب کتاب" />)
 expect(screen.getByRole('heading')).toHaveTextContent('سبد خالی است')
 expect(screen.getByRole('link', {name:'انتخاب کتاب'})).toHaveAttribute('href','/library')
 rerender(<PageLoading cards label="دریافت کتاب‌ها" />)
 expect(screen.getByRole('status')).toHaveAttribute('aria-busy','true')
 expect(screen.getByRole('status')).toHaveTextContent('دریافت کتاب‌ها')
})
it('retries a failed page without exposing internal exception details', () => {
 const retry=vi.fn()
 render(<RouteError error={new Error('private connection string')} retry={retry} />)
 expect(screen.getByRole('alert')).not.toHaveTextContent('private connection string')
 fireEvent.click(screen.getByRole('button',{name:'تلاش مجدد'}))
 expect(retry).toHaveBeenCalledOnce()
 expect(screen.getByRole('link',{name:'بازگشت به خانه'})).toHaveAttribute('href','/')
})
it('shows the actual price, duration and a book detail destination', () => {
 render(<BookTile book={{id:'book-1',title:'کتاب من',imageUrl:'/hero.webp',author:'نویسنده',narrator:'گوینده',price:100000,discount:20,durationSec:120,period:2}} />)
 expect(screen.getByRole('link')).toHaveAttribute('href','/library/book-1')
 expect(screen.getByText('۸۰٬۰۰۰ تومان')).toBeVisible()
 expect(screen.getByText(/02:00/)).toBeVisible()
})
it('shows saved listening progress only for the current account', () => {
 const progress={bookId:'book-1',title:'کتاب من',chapterId:'chapter-2',chapterTitle:'فصل دوم',time:70,updatedAt:Date.now()}
 saveProgress('user-1',progress)
 expect(parseProgress(readProgress('user-1'))).toEqual(progress)
 const {rerender}=render(<ResumeListening userId="user-2" />)
 expect(screen.queryByText('کتاب من')).not.toBeInTheDocument()
 rerender(<ResumeListening userId="user-1" />)
 expect(screen.getByRole('link')).toHaveAttribute('href','/library/book-1/listen?chapter=chapter-2')
 expect(screen.getByText(/01:10/)).toBeVisible()
})
it.each(['bad json','null','{}',JSON.stringify({bookId:'../escape',title:'t',chapterId:'c',chapterTitle:'c',time:5,updatedAt:1}),JSON.stringify({bookId:'b',title:'t',chapterId:'c',chapterTitle:'c',time:-1,updatedAt:1})])('ignores invalid saved playback data: %s', raw => {
 expect(parseProgress(raw)).toBeNull()
})
it('keeps playback optional when storage is blocked', () => {
 vi.spyOn(Storage.prototype,'getItem').mockImplementation(()=>{throw new Error('blocked')})
 vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new Error('blocked')})
 expect(readProgress('user')).toBeNull()
 expect(()=>saveProgress('user',{bookId:'b',title:'t',chapterId:'c',chapterTitle:'c',time:0,updatedAt:1})).not.toThrow()
})
it.each(['https://evil.invalid','//evil.invalid','/\\evil.invalid','/api/payments','/login?next=/login','/library/../../api/payments','/library/%2f%2fevil.invalid','/library\n/evil'])('rejects an unsafe return destination: %s', next=>{
 expect(safeReturnTo(next)).toBe('/library')
})
it('preserves a legitimate post-login destination and query',()=>{
 const target='/library/book-1/listen?chapter=chapter-2'
 expect(safeReturnTo(target)).toBe(target)
 expect(loginHref(target)).toBe('/login?next='+encodeURIComponent(target))
})
it('provides help and navigation in the footer',()=>{
 render(<SiteFooter />)
 expect(screen.getByRole('link',{name:'راهنمای استفاده'})).toHaveAttribute('href','/#questions')
})
