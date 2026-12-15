import { constants } from 'node:fs'
import { copyFile, mkdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import pg from 'pg'

// Explicit invocation only. This script is never part of service startup.
// Stable demo IDs make repeated runs additive without overwriting existing data.
if (process.env.ALLOW_DEMO_SEED !== 'true' || process.env.NODE_ENV === 'production') {
  throw new Error('Demo seed is development-only and requires ALLOW_DEMO_SEED=true')
}
const demoAdminMobile = process.env.DEMO_ADMIN_MOBILE
if (!/^09\d{9}$/.test(demoAdminMobile || '')) throw new Error('DEMO_ADMIN_MOBILE is required')
const root = fileURLToPath(new URL('../', import.meta.url))
const env = dotenv.parse(await readFile(path.join(root, '.env')))
if (env.NODE_ENV === 'production') throw new Error('Demo seed cannot target a production environment')
const uploadRoot = path.resolve(root, env.UPLOAD_DIR || 'uploads')
const client = new pg.Client({ connectionString: env.DATABASE_URL, connectionTimeoutMillis: 5000 })
const day = 86400000
const now = new Date()
const ago = (days) => new Date(now.getTime() - days * day)
const id = (kind, number) => `demo-v1-${kind}-${number}`
const inserted = {}

async function insert(table, data) {
  const keys = Object.keys(data)
  const result = await client.query(
    `INSERT INTO "${table}" (${keys.map(k => `"${k}"`).join(', ')}) VALUES (${keys.map((_, i) => `$${i + 1}`).join(', ')}) ON CONFLICT DO NOTHING`,
    Object.values(data),
  )
  inserted[table] = (inserted[table] || 0) + result.rowCount
}

async function asset(source, key) {
  const target = path.join(uploadRoot, key)
  await mkdir(path.dirname(target), { recursive: true })
  await copyFile(path.join(root, 'public', source), target, constants.COPYFILE_EXCL | constants.COPYFILE_FICLONE)
    .catch(error => { if (error.code !== 'EEXIST') throw error })
  return `/api/files/${key}`
}

const books = [
  ['قصه‌های مسیر (نمونه)', 'نویسنده آزمایشی یک', 180000, 70],
  ['ایستگاه آرامش (نمونه)', 'نویسنده آزمایشی دو', 150000, 50],
  ['سفر کوتاه به فردا (نمونه)', 'نویسنده آزمایشی سه', 120000, 30],
  ['عادت‌های کوچک روزانه (نمونه)', 'نویسنده آزمایشی چهار', 210000, 40],
  ['یک فنجان داستان (نمونه)', 'نویسنده آزمایشی پنج', 95000, 20],
  ['شهر و خاطره‌هایش (نمونه)', 'نویسنده آزمایشی شش', 160000, 60],
].map(([title, author, price, discount], i) => ({ id: id('book', i + 1), title, author, price, discount }))
const priceOf = book => Math.round(book.price * (100 - book.discount) / 100)

async function order(key, userId, book, status, days, paymentStatus = status === 'PAID' ? 'PAID' : 'PENDING') {
  const createdAt = ago(days)
  const paidAt = status === 'PAID' ? createdAt : null
  await insert('Order', { id: id('order', key), userId, amount: priceOf(book), status, createdAt, updatedAt: createdAt, paidAt })
  await insert('OrderItem', { id: id('order-item', key), orderId: id('order', key), bookId: book.id, title: book.title, unitPrice: priceOf(book), quantity: 1 })
  await insert('Payment', {
    id: id('payment', key), orderId: id('order', key), amount: priceOf(book) * 10,
    description: 'داده آزمایشی؛ این رکورد حاصل تراکنش بانکی واقعی نیست.',
    status: paymentStatus, provider: days % 2 === 0 ? 'ONLINE' : 'MEHRA',
    gatewayMessage: 'DEMO: synthetic payment; no gateway request was sent.',
    createdAt, updatedAt: createdAt, paidAt,
  })
}

try {
  await client.connect()
  await client.query('BEGIN')
  // Serialize concurrent runs of this sample seed.
  await client.query('SELECT pg_advisory_xact_lock($1)', [76419201])
  const { rows: [admin] } = await client.query('SELECT "id" FROM "User" WHERE "mobile" = $1 AND "role" = \'ADMIN\'', [demoAdminMobile])
  if (!admin) throw new Error('The requested admin account must exist before seeding.')

  for (let i = 1; i <= 8; i++) {
    await insert('User', { id: id('user', i), name: `کاربر آزمایشی ${i}`, mobile: `0900000000${i}`, role: 'USER', createdAt: ago(i * 2), updatedAt: now })
    const check = await client.query('SELECT "id" FROM "User" WHERE "id" = $1', [id('user', i)])
    if (!check.rowCount) throw new Error('A sample mobile conflicts with an existing account; no data was changed.')
  }

  for (const [index, book] of books.entries()) {
    const imageKey = `images/demo-book-${index + 1}.webp`
    const imageUrl = await asset('hero.webp', imageKey)
    await insert('Book', {
      ...book, imageUrl, imageKey, description: 'داده آزمایشی برای بررسی ظاهر کتابخانه، خرید و پخش فصل‌ها. تصویر و صوت از فایل‌های نمونه موجود پروژه هستند و محتوای اختصاصی این عنوان نیستند.',
      narrator: 'گوینده نمونه', publisher: 'انتشارات آزمایشی', audioPublishing: 'ناشر صوتی آزمایشی',
      period: index + 1, durationSec: 835, isPublished: true, createdAt: ago(20 - index),
    })
    for (let chapter = 1; chapter <= 2; chapter++) {
      const audioKey = `audio/demo-book-${index + 1}-chapter-${chapter}.mp3`
      await asset(chapter === 1 ? 'audio-01.mp3' : '02.mp3', audioKey)
      await insert('Chapter', { id: id('chapter', `${index + 1}-${chapter}`), bookId: book.id, title: `فصل ${chapter} — صوت نمونه`, audioKey, audioName: `sample-${chapter}.mp3`, duration: chapter === 1 ? 406 : 429, position: chapter })
    }
  }

  for (let i = 1; i <= 2; i++) {
    const imageKey = `images/demo-banner-${i}.webp`
    await insert('Banner', { id: id('banner', i), title: i === 1 ? 'پیشنهاد کتاب صوتی (نمونه)' : 'مسابقه باشگاه کتاب (نمونه)', imageKey, imageUrl: await asset('hero.webp', imageKey), link: i === 1 ? '/library' : '/contest', position: i, isActive: true, createdAt: now })
  }

  for (let i = 1; i <= 3; i++) {
    await insert('Contest', {
      id: id('contest', i), bookId: books[i === 3 ? 2 : i - 1].id,
      title: ['همراه قصه‌های مسیر (نمونه)', 'مسابقه پایان‌یافته آرامش (نمونه)', 'مسابقه دوره آینده (نمونه)'][i - 1],
      description: 'مسابقه آزمایشی؛ جوایز و شرکت‌کنندگان نمونه هستند.',
      startsAt: i === 1 ? ago(3) : i === 2 ? ago(20) : ago(-10),
      endsAt: i === 1 ? ago(-30) : i === 2 ? ago(1) : ago(-40),
      minScore: 2, isActive: true, createdAt: ago(i === 2 ? 21 : 1),
    })
    const questions = [
      ['هدف باشگاه کتاب صوتی چیست؟', ['همراهی با کتاب در رفت‌وآمد', 'فروش خودرو', 'رزرو هتل', 'بازی آنلاین']],
      ['برای پخش کتاب خریداری‌شده به کدام بخش می‌رویم؟', ['کتابخانه من', 'خروج', 'بنرها', 'تنظیمات مرورگر']],
      ['کدام گزینه نام یک وسیله حمل‌ونقل عمومی است؟', ['مترو', 'کمد', 'میز', 'قفسه']],
    ]
    for (const [q, [text, options]] of questions.entries()) {
      await insert('Question', { id: id('question', `${i}-${q + 1}`), contestId: id('contest', i), text, options, correctIndex: 0, position: q + 1 })
    }
    for (let p = 1; p <= 2; p++) {
      await insert('Prize', { id: id('prize', `${i}-${p}`), contestId: id('contest', i), title: p === 1 ? 'بسته کتاب صوتی (جایزه نمونه)' : 'اعتبار خرید (جایزه نمونه)', description: 'فقط برای آزمایش؛ فاقد جایزه واقعی.', quantity: p, position: p })
    }
  }

  for (let i = 1; i <= 8; i++) {
    await order(`user-${i}-active`, id('user', i), books[0], 'PAID', i + 1)
    await order(`user-${i}-past`, id('user', i), books[1], 'PAID', i + 2)
  }
  for (let i = 1; i <= 4; i++) await order(`extra-${i}`, id('user', i), books[i + 1], 'PAID', i * 3)
  await order('admin-active', admin.id, books[0], 'PAID', 1)
  await order('admin-past', admin.id, books[1], 'PAID', 4)
  await order('admin-pending', admin.id, books[2], 'PENDING', 0)
  await order('user-failed', id('user', 7), books[3], 'CANCELLED', 1, 'FAILED')
  await order('user-unknown', id('user', 8), books[4], 'PENDING', 0, 'UNKNOWN')
  for (const book of books.slice(2, 4)) await insert('CartItem', { id: id('cart', book.id), userId: admin.id, bookId: book.id, createdAt: now })

  for (let i = 1; i <= 6; i++) {
    const voice = i > 3
    const voiceKey = `voice/demo-entry-${i}.mp3`
    const answers = Object.fromEntries([1, 2, 3].map(q => [id('question', `1-${q}`), q === 3 && i === 3 ? 1 : 0]))
    await insert('ContestEntry', {
      id: id('entry', `active-${i}`), contestId: id('contest', 1), userId: id('user', i),
      voiceUrl: voice ? await asset('audio-01.mp3', voiceKey) : null, voiceKey: voice ? voiceKey : null,
      voiceStatus: voice ? ['PENDING', 'APPROVED', 'REJECTED'][i - 4] : null,
      answers: voice ? null : JSON.stringify(answers), score: voice ? null : i === 3 ? 2 : 3,
      quizAt: voice ? null : ago(1), createdAt: ago(1), updatedAt: now,
    })
  }
  for (let i = 1; i <= 5; i++) {
    await insert('ContestEntry', { id: id('entry', `past-${i}`), contestId: id('contest', 2), userId: i === 5 ? admin.id : id('user', i), answers: JSON.stringify(Object.fromEntries([1, 2, 3].map(q => [id('question', `2-${q}`), 0]))), score: 3, quizAt: ago(2), createdAt: ago(2), updatedAt: now })
  }
  for (const [i, userId] of [id('user', 1), admin.id].entries()) {
    await insert('Winner', { id: id('winner', i + 1), contestId: id('contest', 2), prizeId: id('prize', `2-${i + 1}`), userId, entryId: id('entry', `past-${i === 1 ? 5 : 1}`), createdAt: ago(0.5) })
  }

  await client.query('COMMIT')
  console.log('Demo seed complete. Newly inserted records:', inserted)
} catch (error) {
  await client.query('ROLLBACK').catch(() => {})
  // Never print the connection string or credentials.
  console.error('Demo seed failed:', error.code || error.message)
  process.exitCode = 1
} finally {
  await client.end().catch(() => {})
}
