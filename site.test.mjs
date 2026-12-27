import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { contrast } from './contrast.mjs'

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8')
for (const page of ['index.html', 'craft.html', 'hisaab.html']) {
  test(page + ' has a title, one heading, valid local links and labelled images', () => {
    const html = read(page)
    assert.match(html, /<title>.+<\/title>/)
    assert.equal(html.match(/<h1>/g)?.length, 1)
    for (const [img] of html.matchAll(/<img [^>]+>/g)) assert.match(img, /alt="/)
    for (const [, path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (path.startsWith('https:')) continue
      const url = new URL(path, 'https://subhaan077.github.io/' + page)
      const file = url.pathname.slice(1) || 'index.html'
      assert.ok(existsSync(new URL(file, import.meta.url)), file)
      if (url.hash) assert.ok(read(file).includes('id="' + url.hash.slice(1) + '"'), path)
    }
  })
}

test('text palettes meet AA and the demonstration crosses the boundary', () => {
  const css = read('site.css')
  const themes = [...css.matchAll(/:root[^{]*\{([^}]+)\}/g)]
  assert.equal(themes.length, 2)
  for (const [, properties] of themes) {
    const colors = Object.fromEntries([...properties.matchAll(/--(\w+):(#[a-f0-9]+)/gi)].map(([, k, v]) => [k, v]))
    for (const fg of ['ink', 'accent', 'muted']) {
      for (const bg of ['bg', 'panel']) assert.ok(contrast(colors[fg], colors[bg]).normalAA)
    }
  }
  assert.equal(contrast('#777', '#fff').normalAA, false)
  assert.equal(contrast('#086b58', '#fff').normalAA, true)
})
