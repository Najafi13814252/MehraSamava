import 'dotenv/config'
import pg from 'pg'
import { readdir, stat, unlink } from 'node:fs/promises'
import path from 'node:path'

const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
try {
  await client.connect()
  await client.query('DELETE FROM "SecurityRateLimit" WHERE "expiresAt" < NOW() - INTERVAL \'1 day\'')
  await client.query('DELETE FROM "Session" WHERE "expiresAt" < NOW()')
  await client.query('DELETE FROM "Otp" WHERE "expiresAt" < NOW()')
  const { rows } = await client.query('SELECT "imageKey" AS key FROM "Book" UNION SELECT "imageKey" FROM "Banner" UNION SELECT "audioKey" FROM "Chapter" UNION SELECT "voiceKey" FROM "ContestEntry"')
  const referenced = new Set(rows.map(row => row.key))
  const root = path.resolve(process.env.UPLOAD_DIR || 'uploads')
  for (const kind of ['images', 'audio', 'voice']) {
    for (const name of await readdir(path.join(root, kind)).catch(() => [])) {
      if (!/^[\w-]+\.(jpg|png|webp|mp3|m4a|wav)$/.test(name) || referenced.has(`${kind}/${name}`)) continue
      const filename = path.join(root, kind, name)
      const info = await stat(filename)
      if (info.isFile() && info.mtimeMs < Date.now() - 7 * 86400000) await unlink(filename)
    }
  }
  console.log('Expired security records and old unreferenced uploads cleaned.')
} catch (error) {
  console.error('Security cleanup failed:', error.code || error.message)
  process.exitCode = 1
} finally { await client.end().catch(() => {}) }
