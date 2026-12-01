import { describe, expect, it } from 'vitest'
import {
  clamp,
  formatBytes,
  formatDuration,
  isTypingTarget,
  readSession,
  removeSession,
  sameSnapshot,
  truncate,
  validateImageFile,
  writeSession,
} from './utils'

describe('utils', () => {
  it('clamps numeric values', () => {
    expect(clamp(5, 0, 10)).toBe(5)
    expect(clamp(-4, 0, 10)).toBe(0)
    expect(clamp(42, 0, 10)).toBe(10)
  })

  it('formats byte sizes', () => {
    expect(formatBytes(0)).toBe('0 KB')
    expect(formatBytes(2048)).toBe('2 KB')
    expect(formatBytes(1.5 * 1024 * 1024)).toBe('1.5 MB')
  })

  it('formats durations', () => {
    expect(formatDuration(0)).toBeNull()
    expect(formatDuration(800)).toBe('800 ms')
    expect(formatDuration(2400)).toBe('2.4 s')
    expect(formatDuration(65000)).toBe('1m 5s')
  })

  it('truncates long text without breaking words', () => {
    expect(truncate('short', 10)).toBe('short')
    expect(truncate('a long sentence to shorten', 12)).toBe('a long sent…')
  })

  it('compares snapshots structurally', () => {
    expect(sameSnapshot({ a: 1 }, { a: 1 })).toBe(true)
    expect(sameSnapshot({ a: 1 }, { a: 2 })).toBe(false)
  })

  it('validates image files', () => {
    expect(validateImageFile(null)).toEqual({ valid: false, code: 'missing' })
    expect(validateImageFile({ type: 'image/gif', size: 2048 })).toEqual({
      valid: false,
      code: 'format',
    })
    expect(validateImageFile({ type: 'image/png', size: 11 * 1024 * 1024 })).toEqual({
      valid: false,
      code: 'size',
    })
    expect(validateImageFile({ type: 'image/webp', size: 200 })).toEqual({
      valid: false,
      code: 'empty',
    })
    expect(validateImageFile({ type: 'image/jpeg', size: 4096 })).toEqual({ valid: true })
  })

  it('detects typing targets', () => {
    expect(isTypingTarget({ tagName: 'INPUT' })).toBe(true)
    expect(isTypingTarget({ tagName: 'TEXTAREA' })).toBe(true)
    expect(isTypingTarget({ tagName: 'BUTTON' })).toBe(false)
    expect(isTypingTarget({ tagName: 'DIV', isContentEditable: true })).toBe(true)
  })

  it('persists session values safely', () => {
    writeSession('test-session', { id: 'abc' })
    expect(readSession('test-session')).toEqual({ id: 'abc' })
    removeSession('test-session')
    expect(readSession('test-session')).toBeNull()
  })
})
