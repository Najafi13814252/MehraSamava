import { execFile, spawn } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdtemp, rm, access } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import pg from 'pg'

// Never load .env. The normal application database is never used by this runner.
const run = promisify(execFile)
let directory, bin, started = false
let url = process.env.SECURITY_TEST_DATABASE_URL
try {
  if (url) {
    if (!new URL(url).pathname.endsWith('/mehra_security_test')) throw new Error('Integration DB must be named mehra_security_test')
  } else {
    directory = await mkdtemp(path.join(tmpdir(), 'mehra-security-pg-'))
    for (const candidate of [process.env.PG_TEST_BIN, '/usr/lib/postgresql/16/bin', '/usr/bin'].filter(Boolean)) {
      try { await access(path.join(candidate, 'initdb')); bin = candidate; break } catch {}
    }
    if (!bin) throw new Error('Install PostgreSQL server tools or supply SECURITY_TEST_DATABASE_URL for a dedicated test DB')
    await run(path.join(bin, 'initdb'), ['-D', path.join(directory, 'data'), '--username=security_test', '--auth=trust', '--no-locale'])
    started = true
    await run(path.join(bin, 'pg_ctl'), ['-D', path.join(directory, 'data'), '-l', path.join(directory, 'postgres.log'), '-o', `-k ${directory} -h '' -p 55439`, '-w', 'start'])
    const admin = new pg.Client({ user: 'security_test', host: directory, port: 55439, database: 'postgres' })
    await admin.connect(); await admin.query('CREATE DATABASE mehra_security_test'); await admin.end()
    url = `postgresql://security_test@localhost:55439/mehra_security_test?host=${encodeURIComponent(directory)}`
  }
  const child = spawn(process.execPath, ['node_modules/vitest/vitest.mjs', 'run', '--config', 'vitest.integration.config.mts'], {
    stdio: 'inherit', env: { ...process.env, DATABASE_URL: url, SECURITY_TEST_DATABASE_URL: url, MIGRATION_DATABASE_URL: '', DOTENV_CONFIG_PATH: '/dev/null', NODE_ENV: 'test' },
  })
  process.exitCode = await new Promise((resolve, reject) => { child.on('error', reject); child.on('exit', code => resolve(code ?? 1)) })
} catch (error) {
  console.error('Isolated database test failed:', error.message)
  process.exitCode = 1
} finally {
  if (started) await run(path.join(bin, 'pg_ctl'), ['-D', path.join(directory, 'data'), '-m', 'immediate', '-w', 'stop']).catch(() => {})
  if (directory) await rm(directory, { recursive: true, force: true })
}
