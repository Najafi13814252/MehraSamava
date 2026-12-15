import { describe, it, expect } from 'vitest'
import { sendOtpSchema, verifyOtpSchema } from '@/schemas/auth'
import { bookSchema, chapterSchema } from '@/schemas/book'
import { contestSchema, questionSchema, prizeSchema } from '@/schemas/contest'
import { createPaymentSchema } from '@/schemas/payment'
import { bookInput, contestInput, question } from './support/fixtures'

describe('authentication input', () => {
  it('trims registration fields and accepts existing users without a name', () => {
    expect(sendOtpSchema.parse({ mobile: ' 09123456789 ', name: ' نام ' })).toEqual({ mobile: '09123456789', name: 'نام' })
    expect(sendOtpSchema.safeParse({ mobile: '09123456789' }).success).toBe(true)
  })
  it.each(['', '9123456789', '0912345678', '۰۹۱۲۳۴۵۶۷۸۹', '+989123456789'])('rejects invalid mobile %s', mobile => {
    expect(sendOtpSchema.safeParse({ mobile }).success).toBe(false)
  })
  it.each(['12345', '1234567', 'abcdef', '۱۲۳۴۵۶'])('rejects invalid OTP %s', code => {
    expect(verifyOtpSchema.safeParse({ mobile: '09123456789', code }).success).toBe(false)
  })
})

describe('book input', () => {
  it('accepts a complete book', () => expect(bookSchema.parse(bookInput)).toEqual(bookInput))
  it.each([{ price: -1 }, { price: 1.5 }, { discount: 101 }, { discount: -1 }, { period: 0 }, { chapters: [] }, { title: ' ' }, { imageUrl: '' }])('rejects invalid fields %j', patch => {
    expect(bookSchema.safeParse({ ...bookInput, ...patch }).success).toBe(false)
  })
  it('rejects missing audio, negative duration and too many chapters', () => {
    expect(chapterSchema.safeParse({ ...bookInput.chapters[0], audioKey: '' }).success).toBe(false)
    expect(chapterSchema.safeParse({ ...bookInput.chapters[0], duration: -1 }).success).toBe(false)
    expect(bookSchema.safeParse({ ...bookInput, chapters: Array(61).fill(bookInput.chapters[0]) }).success).toBe(false)
  })
})

describe('contests and payment methods', () => {
  it('accepts a complete contest and coerces form dates', () => {
    expect(contestSchema.parse({ ...contestInput, startsAt: '2026-01-01' }).startsAt).toBeInstanceOf(Date)
  })
  it.each([{ endsAt: '2025-01-01' }, { endsAt: contestInput.startsAt }, { prizes: [] }, { minScore: 51 }, { startsAt: 'invalid' }])('rejects invalid contest %j', patch => {
    expect(contestSchema.safeParse({ ...contestInput, ...patch }).success).toBe(false)
  })
  it('requires four nonempty options, a valid answer, and a positive prize quantity', () => {
    for (const patch of [{ options: ['الف'] }, { options: ['', 'ب', 'ج', 'د'] }, { correctIndex: 4 }]) {
      expect(questionSchema.safeParse({ ...question, ...patch }).success).toBe(false)
    }
    expect(prizeSchema.safeParse({ title: 'جایزه', quantity: 0 }).success).toBe(false)
  })
  it.each(['mehra', 'online'])('accepts %s', method => expect(createPaymentSchema.safeParse({ method }).success).toBe(true))
  it.each(['cash', '', null])('rejects method %s', method => expect(createPaymentSchema.safeParse({ method }).success).toBe(false))
})
