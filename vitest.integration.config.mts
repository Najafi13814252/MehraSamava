import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)), 'server-only': fileURLToPath(new URL('./tests/support/server-only.ts', import.meta.url)) } },
  test: { environment: 'node', include: ['tests/integration/*.integration.ts'], fileParallelism: false, testTimeout: 15000, hookTimeout: 30000 },
})
