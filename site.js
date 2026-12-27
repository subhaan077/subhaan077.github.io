import { screens, wrapIndex } from './gallery.mjs'

const byId = id => document.getElementById(id)
const mode = byId('mode')
const root = document.documentElement
let dark = matchMedia('(prefers-color-scheme: dark)').matches
try {
  const preference = localStorage.getItem('mode')
  if (preference) dark = preference === 'dark'
} catch { /* Storage may be disabled. */ }

function applyMode() {
  root.dataset.mode = dark ? 'dark' : 'light'
  mode.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode')
}
applyMode()
mode.hidden = false
mode.onclick = () => {
  dark = !dark
  applyMode()
  try { localStorage.setItem('mode', root.dataset.mode) } catch { /* Session only. */ }
}

if (byId('gallery')) setupGallery()
if (byId('lab')) setupLab()

async function setupLab() {
  const { contrast } = await import('./contrast.mjs')
  const ink = byId('ink')
  const paper = byId('paper')
  function update() {
    const { ratio, normalAA, largeAA } = contrast(ink.value, paper.value)
    byId('sample').style.color = ink.value
    byId('sample').style.backgroundColor = paper.value
    byId('score').textContent = `${ratio.toFixed(3)}∶1 · AA normal ${normalAA ? 'pass' : 'fail'} · AA large ${largeAA ? 'pass' : 'fail'}`
  }
  byId('example').onclick = () => {
    ink.value = '#086b58'
    paper.value = '#ffffff'
    update()
  }
  ink.oninput = paper.oninput = update
  update()
  byId('lab').hidden = false
}

function setupGallery() {
  const gallery = byId('gallery')
  const dialog = document.querySelector('dialog')
  const project = byId('project')
  const layout = byId('layout')
  const theme = byId('theme')
  const query = new URLSearchParams(location.search)
  for (const field of [project, layout, theme]) {
    const value = query.get(field.id)
    if ([...field.options].some(option => option.value === value)) field.value = value
  }

  const more = byId('more')
  let expanded = false
  let items = []
  let current = 0
  function show(index) {
    current = wrapIndex(index, items.length)
    const { title, file } = items[current]
    byId('preview').src = 'assets/' + file
    byId('preview').alt = title
    byId('caption').textContent = title
    byId('position').textContent = `${current + 1} / ${items.length}`
    if (!dialog.open) dialog.showModal()
  }
  byId('prev').onclick = () => show(current - 1)
  byId('next').onclick = () => show(current + 1)
  byId('close').onclick = () => dialog.close()
  dialog.onkeydown = event => {
    if (event.key === 'ArrowRight') show(current + 1)
    if (event.key === 'ArrowLeft') show(current - 1)
  }
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close()
  }

  function render() {
    byId('theme-filter').hidden = project.value !== 'khata'
    gallery.classList.toggle('desktop', layout.value === 'desktop')
    items = screens(project.value, layout.value, theme.value)
    more.textContent = expanded ? 'Show fewer screens' : 'Show all ' + items.length + ' screens in this view'
    more.hidden = items.length <= 4
    more.setAttribute('aria-expanded', String(expanded))
    gallery.replaceChildren(...items.slice(0, expanded ? items.length : 4).map(({ title, file }, index) => {
      const button = document.createElement('button')
      const image = document.createElement('img')
      image.loading = 'lazy'
      image.alt = ''
      image.src = 'assets/' + file
      const label = document.createElement('span')
      label.textContent = title
      button.append(image, label)
      button.onclick = () => show(index)
      return button
    }))
  }

  more.onclick = () => {
    expanded = !expanded
    render()
    if (expanded) gallery.children[4].focus()
    else byId('project').focus()
  }
  byId('filters').onchange = () => {
    expanded = false
    render()
    const params = new URLSearchParams({project: project.value, layout: layout.value})
    if (project.value === 'khata') params.set('theme', theme.value)
    history.replaceState(null, '', '?' + params + '#screens')
  }
  byId('filters').hidden = false
  render()
}
