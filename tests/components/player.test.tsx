// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { PlayerControls } from '@/app/library/_components/player-controls'
const { state, remote } = vi.hoisted(() => ({ state: { paused: true, currentTime: 10, duration: 100, playbackRate: 1 }, remote: { play: vi.fn(), pause: vi.fn(), seek: vi.fn(), changePlaybackRate: vi.fn() } }))
vi.mock('@vidstack/react', () => ({ useMediaRemote: () => remote, useMediaState: (key: keyof typeof state) => state[key] }))
afterEach(cleanup)
beforeEach(() => { Object.assign(state, { paused: true, currentTime: 10, duration: 100, playbackRate: 1 }) })
it('plays, pauses, seeks and opens the playlist', () => {
  const playlist = vi.fn(); const { rerender } = render(<PlayerControls onPlaylistClick={playlist} />)
  fireEvent.click(screen.getByRole('button', { name: 'پخش' })); expect(remote.play).toHaveBeenCalled()
  state.paused = false; rerender(<PlayerControls onPlaylistClick={playlist} />)
  fireEvent.click(screen.getByRole('button', { name: 'توقف' })); expect(remote.pause).toHaveBeenCalled()
  fireEvent.change(screen.getByRole('slider'), { target: { value: '45' } }); expect(remote.seek).toHaveBeenLastCalledWith(45)
  fireEvent.click(screen.getByRole('button', { name: 'فهرست' })); expect(playlist).toHaveBeenCalled()
})
it('clamps skipping to the start and end of audio', () => {
  const { rerender } = render(<PlayerControls />)
  fireEvent.click(screen.getByRole('button', { name: '۱۵ ثانیه عقب' })); expect(remote.seek).toHaveBeenLastCalledWith(0)
  state.currentTime = 95; rerender(<PlayerControls />)
  fireEvent.click(screen.getByRole('button', { name: '۱۵ ثانیه جلو' })); expect(remote.seek).toHaveBeenLastCalledWith(100)
})
it('cycles speed and handles unloaded media', () => {
  const { rerender } = render(<PlayerControls />)
  fireEvent.click(screen.getByRole('button', { name: 'سرعت x1' })); expect(remote.changePlaybackRate).toHaveBeenLastCalledWith(1.25)
  state.playbackRate = 2; state.duration = NaN; state.currentTime = NaN; rerender(<PlayerControls />)
  fireEvent.click(screen.getByRole('button', { name: 'سرعت x2' })); expect(remote.changePlaybackRate).toHaveBeenLastCalledWith(1)
  expect(screen.getByRole('slider')).toBeDisabled()
  expect(screen.getByRole('button', { name: '۱۵ ثانیه جلو' })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'فهرست' })).toBeDisabled()
})
