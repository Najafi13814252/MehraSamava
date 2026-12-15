import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)), 'server-only': fileURLToPath(new URL('./tests/support/server-only.ts', import.meta.url)) } },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['./tests/setup.ts'],
    clearMocks: true,
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
    coverage: {
      provider: 'v8',
      include: ['lib/**/*.{ts,tsx}', 'schemas/**/*.ts', 'data/**/*.ts', 'app/actions/**/*.ts', 'app/api/**/*.ts', 'app/(auth)/login/page.tsx', 'proxy.ts', 'components/**/*.tsx', 'app/**/_components/**/*.tsx'],
      exclude: ['lib/prisma.ts', '**/*skeleton*'],
      reporter: ['text', 'html', 'json-summary'],
      thresholds: {
        statements: 72, lines: 74, branches: 67, functions: 58,
        'lib/auth/**/*.ts': { statements: 95, lines: 95, branches: 90, functions: 95 },
        'lib/payment/**/*.ts': { statements: 89, lines: 90, branches: 85, functions: 90 },
        'app/actions/**/*.ts': { statements: 90, lines: 90, branches: 75, functions: 90 },
        'app/api/**/*.ts': { statements: 85, lines: 85, branches: 75, functions: 90 },
        'schemas/**/*.ts': { statements: 100, lines: 100, branches: 100, functions: 100 },
      },
    },
  },
})
