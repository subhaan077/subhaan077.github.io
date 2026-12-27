import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { screens, wrapIndex } from './gallery.mjs'

test('every published screenshot belongs to exactly one gallery', () => {
  const files = []
  for (const layout of ['phone', 'desktop']) {
    for (const theme of ['dark', 'light']) {
      const list = screens('khata', layout, theme)
      assert.equal(list.length, theme === 'dark' ? 16 : 19)
      files.push(...list.map(item => item.file))
    }
    files.push(...screens('craft', layout).map(item => item.file))
  }
  assert.equal(new Set(files).size, 91)
  assert.deepEqual(files.sort(), readdirSync(new URL('./assets/', import.meta.url)).sort())
})

test('previous and next cycle in both directions', () => {
  assert.equal(wrapIndex(-1, 16), 15)
  assert.equal(wrapIndex(16, 16), 0)
  assert.equal(wrapIndex(6, 16), 6)
})
