import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { validate } from './content.mjs'

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8')
for (const page of ['index.html', 'craft.html', 'hisaab.html','editor.html']) {
  test(page + ' has a title, one heading, valid local links and labelled images', () => {
    const html = read(page)
    assert.match(html, /<title>.+<\/title>/)
    assert.equal(html.match(/<h1>/g)?.length, 1)
    for (const [img] of html.matchAll(/<img [^>]+>/g)) assert.match(img, /alt="/)
    for (const [, path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (/^(https:|tel:|mailto:)/.test(path)) continue
      const url = new URL(path, 'https://subhaan077.github.io/' + page)
      const file = url.pathname.slice(1) || 'index.html'
      assert.ok(existsSync(new URL(file, import.meta.url)), file)
      if (url.hash) assert.ok(read(file).includes('id="' + url.hash.slice(1) + '"'), path)
    }
  })
}

test('light and dark text palettes meet AA', () => {
  function luminance(hex) {
    return [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
      const channel = parseInt(hex.slice(1+2*i, 3+2*i), 16) / 255
      const linear = channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
      return sum + weight * linear
    }, 0)
  }
  const css = read('site.css')
  const themes = [...css.matchAll(/:root[^{]*\{([^}]+)\}/g)]
  assert.equal(themes.length, 2)
  for (const [, properties] of themes) {
    const colors = Object.fromEntries([...properties.matchAll(/--(\w+):(#[a-f0-9]+)/gi)].map(([, k, v]) => [k, v]))
    for (const fg of ['ink', 'accent', 'muted']) {
      for (const bg of ['bg', 'panel']) {
        const a = luminance(colors[fg]), b = luminance(colors[bg])
        assert.ok((Math.max(a,b) + .05) / (Math.min(a,b) + .05) >= 4.5, fg + ' on ' + bg)
      }
    }
  }
})

const source = () => JSON.parse(read('portfolio.json'))
test('public data and self-hosted resources exist', () => {
  const data = validate(source())
  const paths = [...read('site.css').matchAll(/url\(([^)]+)\)/g)].map(m=>m[1])
  for (const row of [...data.projects,...data.skills]) {
    for (const key of ['image','secondImage','video','link','study','secondaryLink']) {
      if (row[key] && !row[key].startsWith('https://')) paths.push(row[key])
    }
  }
  for (const path of paths) assert.ok(existsSync(new URL(path,import.meta.url)),path)
})
test('project and skill changes only need data', () => {
  const data = source()
  data.projects.unshift({id:'my-project',title:'Sample',category:'Web',description:'Demo',stack:'CSS',button:'Visit',link:'https://example.com'})
  data.skills.push({title:'Tooling',tools:'Git'})
  assert.equal(validate(data).projects[0].id,'my-project')
})
test('prevent invalid editor data', () => {
  const data = source()
  data.projects.push(data.projects[0])
  assert.throws(()=>validate(data),/duplicate/)
  const invalid = source()
  invalid.skills[0].link = 'javascript:alert(1)'
  assert.throws(()=>validate(invalid),/HTTPS/)
  assert.throws(()=>validate({projects:[],skills:[]}),/at least/)
})
test('approved contact links and motion preference', () => {
  const html = read('index.html')
  assert.match(html,/href="tel:\+923303041714"/)
  assert.match(html,/href="mailto:subhaanabdul28@gmail\.com"/)
  assert.match(read('site.css'),/prefers-reduced-motion:reduce/)
})

test('editor rejects incomplete fields and pairs', () => {
  const data = source()
  const sample = {id:'demo',title:'Demo',category:'Tools',description:'A demo',stack:'JS',button:'Visit',link:'https://example.org'}
  data.projects.push(sample)
  sample.secondary = 'More'
  assert.throws(() => validate(data), /secondary/)
  sample.secondaryLink = 'https://example.org/more'
  sample.secondImage = 'images/second.webp'
  assert.throws(() => validate(data), /main image/)
  sample.image = 'images/first.webp'
  assert.equal(validate(data).projects.at(-1).title, 'Demo')
  sample.link = 'github.com/example'
  assert.throws(() => validate(data), /https:/)
  sample.link = ''
  assert.throws(() => validate(data), /project link/)
})

test('project controls use accessible names and unique targets', () => {
  const html = read('index.html')
  for (const direction of ['Previous', 'Next']) {
    assert.ok(html.includes('aria-controls="stage" aria-label="' + direction + ' project"'))
  }
  assert.equal(html.match(/id="stage"/g)?.length, 1)
  assert.match(html, /label for="project"/)
  assert.match(html, /role="status" id="project-status"/)
})

test('public pages and project entries do not expose private files or repo links', () => {
  for (const page of ['index.html','craft.html','hisaab.html','portfolio.json','README.md']) {
    assert.doesNotMatch(read(page), /\.pdf\b|github\.com\/subhaan077\/(?:hisaab-private|cutiescraft-next)\b/i)
  }
})
