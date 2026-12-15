import sharp from 'sharp'
import { afterEach, expect, it, vi } from 'vitest'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

let directory: string
afterEach(async () => { if (directory) await rm(directory, { recursive: true, force: true }) })
async function storage() {
  directory = await mkdtemp(path.join(tmpdir(), 'mehra-test-'))
  vi.stubEnv('UPLOAD_DIR', directory)
  vi.resetModules()
  return import('@/lib/storage')
}
it('saves files with generated names, resolves keys, and deletes only valid keys', async () => {
  const { saveUpload, resolveKey, deleteUploads } = await storage()
  const uploaded = await saveUpload(new File([new Uint8Array(await sharp({ create: { width: 2, height: 2, channels: 3, background: 'red' } }).jpeg().toBuffer())], '../../danger.jpg', { type: 'image/jpeg' }), 'images')
  expect(uploaded.key).toMatch(/^images\/[a-f0-9-]+\.jpg$/)
  expect((await sharp(await readFile(resolveKey(uploaded.key)!)).metadata()).format).toBe('jpeg')
  const sentinel = path.join(directory, 'sentinel')
  await writeFile(sentinel, 'keep')
  await deleteUploads([uploaded.key, null, undefined, '../sentinel', 'images/missing.jpg'])
  await expect(readFile(resolveKey(uploaded.key)!)).rejects.toThrow()
  expect(await readFile(sentinel, 'utf8')).toBe('keep')
})
it('rejects traversal and unrecognized upload kinds', async () => {
  const { resolveKey, isUploadKind } = await storage()
  for (const key of ['../secret', 'images/../../secret', '/etc/passwd', 'images/a/b.jpg', 'images/%2e%2e.jpg', 'unknown/test.mp3']) expect(resolveKey(key)).toBeNull()
  expect(isUploadKind('images')).toBe(true)
  for (const kind of ['__proto__', 'constructor', null, 1]) expect(isUploadKind(kind)).toBe(false)
})
it('rejects unsupported types, empty files and oversized files before writing', async () => {
  const { saveUpload, UPLOAD_RULES } = await storage()
  await expect(saveUpload(new File(['x'], 'test.svg', { type: 'image/svg+xml' }), 'images')).rejects.toThrow('فرمت')
  await expect(saveUpload(new File([], 'test.jpg', { type: 'image/jpeg' }), 'images')).rejects.toThrow('حجم')
  const file = new File(['x'], 'test.mp3', { type: 'audio/mpeg' })
  Object.defineProperty(file, 'size', { value: UPLOAD_RULES.voice.maxSize + 1 })
  await expect(saveUpload(file, 'voice')).rejects.toThrow('حجم')
})
it('serves complete files and byte ranges for seeking audio', async () => {
  await storage()
  const { fileResponse } = await import('@/lib/file-response')
  const filename = path.join(directory, 'test.mp3')
  await writeFile(filename, '0123456789')
  const response = await fileResponse(new Request('http://localhost/file'), filename, 'private, no-store')
  expect(response.status).toBe(200)
  expect(response.headers.get('content-type')).toBe('audio/mpeg')
  expect(response.headers.get('cache-control')).toBe('private, no-store')
  expect(await response.text()).toBe('0123456789')
  for (const [range, content, contentRange] of [['bytes=2-4', '234', 'bytes 2-4/10'], ['bytes=7-', '789', 'bytes 7-9/10'], ['bytes=-3', '789', 'bytes 7-9/10'], ['bytes=8-99', '89', 'bytes 8-9/10']]) {
    const part = await fileResponse(new Request('http://localhost/file', { headers: { range } }), filename, 'private')
    expect(part.status).toBe(206)
    expect(part.headers.get('content-range')).toBe(contentRange)
    expect(await part.text()).toBe(content)
  }
  for (const range of ['invalid', 'bytes=10-20', 'bytes=5-2', 'bytes=0-1,4-5']) expect((await fileResponse(new Request('http://localhost/file', { headers: { range } }), filename, 'private')).status).toBe(416)
  expect((await fileResponse(new Request('http://localhost/file'), directory, 'private')).status).toBe(404)
})
it('rejects spoofed image/audio MIME and removes rejected files', async () => {
  const { saveUpload } = await storage()
  for (const [mime, name, kind] of [['image/jpeg', 'fake.jpg', 'images'], ['audio/mpeg', 'fake.mp3', 'voice'], ['audio/mp4', 'fake.m4a', 'voice']] as const) {
    await expect(saveUpload(new File(['<script>not media</script>'], name, { type: mime }), kind)).rejects.toThrow('محتوای')
  }
  const { readdir } = await import('node:fs/promises')
  expect(await readdir(path.join(directory, 'voice'))).toEqual([])
})
it('accepts real WAV audio after ffprobe verifies the container and an audio stream', async () => {
  const { saveUpload, resolveKey } = await storage()
  const bytes = Buffer.alloc(44 + 1600)
  bytes.write('RIFF'); bytes.writeUInt32LE(bytes.length - 8, 4); bytes.write('WAVEfmt ', 8)
  bytes.writeUInt32LE(16, 16); bytes.writeUInt16LE(1, 20); bytes.writeUInt16LE(1, 22)
  bytes.writeUInt32LE(8000, 24); bytes.writeUInt32LE(16000, 28); bytes.writeUInt16LE(2, 32); bytes.writeUInt16LE(16, 34)
  bytes.write('data', 36); bytes.writeUInt32LE(1600, 40)
  const uploaded = await saveUpload(new File([bytes], 'test.wav', { type: 'audio/wav' }), 'voice')
  expect(await readFile(resolveKey(uploaded.key)!)).toEqual(bytes)
})
