import { describe, expect, it } from 'vitest'
import en from './en'
import fr from './fr'
import ar from './ar'

function flattenKeys(value, prefix = '') {
  return Object.entries(value).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key
    if (child && typeof child === 'object' && !Array.isArray(child)) {
      return flattenKeys(child, path)
    }
    return [path]
  })
}

describe('translations', () => {
  const englishKeys = flattenKeys(en).sort()

  it.each([
    ['French', fr],
    ['Arabic', ar],
  ])('%s dictionary matches the English key set', (_label, dictionary) => {
    const keys = flattenKeys(dictionary).sort()
    expect(keys).toEqual(englishKeys)
  })

  it('contains no empty string values', () => {
    for (const [label, dictionary] of [
      ['English', en],
      ['French', fr],
      ['Arabic', ar],
    ]) {
      for (const key of flattenKeys(dictionary)) {
        const value = key.split('.').reduce((node, part) => node?.[part], dictionary)
        expect(value, `${label}.${key}`).not.toBe('')
      }
    }
  })
})
