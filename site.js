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
  gallery.replaceChildren(...items.map(({ title, file }, index) => {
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

byId('filters').onchange = () => {
  render()
  const params = new URLSearchParams({project: project.value, layout: layout.value})
  if (project.value === 'khata') params.set('theme', theme.value)
  history.replaceState(null, '', '?' + params + '#screens')
}
byId('filters').hidden = false
render()
