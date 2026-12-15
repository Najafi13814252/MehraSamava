// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { getAudioDuration } from '@/lib/audio'

it.each(['loadedmetadata', 'error'])('reads metadata and releases the object URL on %s', async event => {
  const target = new EventTarget()
  Object.defineProperty(target, 'duration', { value: 90.6 })
  vi.stubGlobal('Audio', class { constructor() { return target } })
  const create = vi.fn(() => 'blob:test'); const revoke = vi.fn()
  Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: create })
  Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revoke })
  const promise = getAudioDuration(new File(['audio'], 'test.mp3'))
  target.dispatchEvent(new Event(event))
  expect(await promise).toBe(event === 'error' ? 0 : 91)
  expect(revoke).toHaveBeenCalledWith('blob:test')
})
