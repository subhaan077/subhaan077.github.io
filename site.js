import { readPortfolio, validate } from './content.mjs'
import { contrast } from './contrast.mjs'
import { screens, wrapIndex } from './gallery.mjs'

const byId = id => document.getElementById(id)
const mode = byId('mode')
const root = document.documentElement
let dark = false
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

const menu = byId('menu')
const nav = byId('navigation')
menu.hidden = false
function toggleNav(open) {
  menu.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('open', open)
}
menu.onclick = () => toggleNav(!nav.classList.contains('open'))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleNav(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleNav(false)
    menu.focus()
  }
})

function scrollEffects() {
  const hero = document.querySelector('.hero')
  const curve = document.querySelector('.curve')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let pending = false
  let previous = -1
  let height = hero.offsetHeight
  function update() {
    pending = false
    const progress = reduced.matches ? 0 : Math.min(1, Math.max(0, scrollY / height))
    if (previous === progress) return
    previous = progress
    hero.style.setProperty('--title-y', progress * 18 + '%')
    hero.style.setProperty('--portrait-y', progress * 8 + '%')
    curve.style.setProperty('--bend', Math.sin(progress * Math.PI))
  }
  function queue() {
    if (!pending) requestAnimationFrame(update)
    pending = true
  }
  new ResizeObserver(() => { height = hero.offsetHeight; queue() }).observe(hero)
  reduced.addEventListener('change', queue)
  addEventListener('scroll', queue, {passive:true})
  update()
}

function setupContact() {
  const copy = byId('copy')
  if (!navigator.clipboard) return
  copy.hidden = false
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(document.querySelector('[href^="mailto:"]').href.slice(7))
      copy.textContent = 'Email copied'
    } catch {
      copy.textContent = 'Select the address to copy'
    }
    setTimeout(() => { copy.textContent = 'Copy email' }, 2400)
  }
}

function element(tag, text, name) {
  const el = document.createElement(tag)
  if (text) el.textContent = text
  if (name) el.className = name
  return el
}
function link(url, title, name) {
  const a = element('a', title, name)
  a.href = url
  return a
}
function renderSkills(skills) {
  byId('skills-list').replaceChildren(...skills.map(skill => {
    const row = skill.link ? link(skill.link) : element('div')
    row.append(element('strong',skill.title), element('span',skill.tools))
    if (skill.link) row.append(element('i','↗'))
    return row
  }))
}

function openMovie(project) {
  const film = byId('film')
  const video = film.querySelector('video')
  byId('film-title').textContent = project.title
  const transcript = byId('transcript')
  transcript.hidden = !project.study
  if (project.study) transcript.href = ['craft','khata'].includes(project.id) ? project.study.split('#')[0] + '#demo' : project.study
  video.src = project.video
  film.onclose = () => {
    video.pause()
    video.removeAttribute('src')
    video.load()
  }
  film.showModal()
  video.play().catch(() => { /* Native controls are available. */ })
}

function visual(p) {
  if (p.id === 'contrast') {
    const container = element('div', '', 'visual checker')
    container.append(byId('checker').content.cloneNode(true))
    return container
  }
  const kind = p.secondImage ? 'phones' : p.id === 'craft' ? 'store' : 'single'
  const cover = link(p.study || p.link, '', 'visual ' + kind)
  cover.setAttribute('aria-label', 'Explore ' + p.title)
  if (!p.image) {
    cover.className = 'visual letter'
    cover.textContent = Array.from(p.title)[0]
    return cover
  }
  for (const path of [p.image,p.secondImage].filter(Boolean)) {
    const img = element('img')
    img.alt = p.title + ' preview'
    img.src = path
    img.onerror = () => {
      cover.className = 'visual letter'
      cover.textContent = Array.from(p.title)[0]
    }
    if (kind === 'store') {
      const frame = element('div','','browser')
      frame.append(img)
      cover.append(frame)
    } else cover.append(img)
  }
  return cover
}

function projectPanel(project, index) {
  const article = element('article')
  article.dataset.project = project.id
  const description = element('div','','description')
  const number = String(index+1).padStart(2,'0')
  const actions = element('div','','actions')
  const main = link(project.link,project.button,'pill')
  main.append(element('i',project.link.endsWith('.apk') ? '↓' : '↗'))
  actions.append(main)
  if (project.video) {
    const watch = element('button','Watch demo','watch')
    watch.append(element('b','▶'))
    watch.onclick = () => openMovie(project)
    actions.append(watch)
  }
  if (project.secondaryLink) actions.append(link(project.secondaryLink,project.secondary + ' ↗'))
  description.append(
    element('p', number + '  /  ' + project.category,'eyebrow'),
    element('h3', project.title),
    element('p',project.description),
    element('p',project.stack.split(',').map(s=>s.trim()).join('  /  '),'stack'),
    actions
  )
  const under = element('div','','under')
  if (project.study) under.append(link(project.study,'Case study ↗'))
  if (['khata','craft'].includes(project.id)) under.append(link('#screens','All screens ↗'))
  under.hidden = !under.childElementCount
  article.append(visual(project),description,under)
  return article
}

function setupWork({projects,skills}) {
  renderSkills(skills)
  const select = byId('project')
  const stage = byId('stage')
  const gallery = setupGallery()
  const section = byId('screens')
  for (const p of projects) select.add(new Option(p.title,p.id))
  document.querySelector('.browse').hidden = false
  for (const [id, delta] of [['work-prev',-1], ['work-next',1]]) {
    const button = byId(id)
    button.hidden = projects.length < 2
    button.onclick = () => {
      select.selectedIndex = wrapIndex(select.selectedIndex + delta, projects.length)
      select.dispatchEvent(new Event('change'))
    }
  }
  byId('fallback').hidden = true
  function display(id) {
    const index = Math.max(0,projects.findIndex(p => p.id === id))
    const p = projects[index]
    select.value = p.id
    stage.replaceChildren(projectPanel(p,index))
    if (p.id === 'contrast') setupLab()
    byId('work-count').textContent = [index+1, projects.length].map(n => String(n).padStart(2,'0')).join(' / ')
    byId('project-status').textContent = p.title + ', project ' + (index+1) + ' of ' + projects.length
    section.hidden = true
  }
  function url(hash) {
    const params = new URLSearchParams(location.search)
    params.set('project',select.value)
    params.delete('layout')
    params.delete('theme')
    history.replaceState(null,'','?' + params + hash)
  }
  function sync(initial = false) {
    const hash = location.hash
    const fromUrl = new URLSearchParams(location.search).get('project')
    const choice = hash === '#contrast' ? 'contrast' : fromUrl
    if (initial || (choice && select.value !== choice)) display(choice)
    if (hash === '#screens' && ['craft','khata'].includes(select.value)) {
      gallery()
      byId('gallery-title').focus({preventScroll:true})
      section.scrollIntoView({behavior:initial ? 'instant':'auto'})
    } else if (hash === '#contrast' || (initial && hash === '#work')) {
      byId('work').scrollIntoView({behavior:'instant'})
    } else if (initial && ['#skills','#about','#contact'].includes(hash)) {
      byId(hash.slice(1)).scrollIntoView({behavior:'instant'})
    }
  }
  select.onchange = () => {
    display(select.value)
    url('#work')
  }
  byId('close-gallery').onclick = () => {
    section.hidden = true
    url('#work')
    select.focus({preventScroll:true})
    byId('work').scrollIntoView()
  }
  addEventListener('hashchange', () => sync())
  addEventListener('pageshow', e => { if (e.persisted) sync(true) })
  sync(true)
}
function setupLab() {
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
  const dialog = byId('viewer')
  const project = byId('project')
  const layout = byId('layout')
  const theme = byId('theme')
  const query = new URLSearchParams(location.search)
  for (const field of [layout, theme]) {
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
  let startX
  const preview = byId('preview')
  preview.ontouchstart = e => { startX = e.touches.length === 1 ? e.touches[0].clientX : null }
  preview.ontouchend = e => {
    if (startX == null || e.touches.length) return
    const dx = e.changedTouches[0].clientX - startX
    if (Math.abs(dx) > 55) show(current + (dx < 0 ? 1 : -1))
  }
  dialog.onkeydown = event => {
    if (event.key === 'ArrowRight') show(current + 1)
    if (event.key === 'ArrowLeft') show(current - 1)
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
    else byId('gallery-title').focus()
  }
  byId('filters').onchange = () => {
    expanded = false
    render()
    const params = new URLSearchParams({project: project.value, layout: layout.value})
    if (project.value === 'khata') params.set('theme', theme.value)
    if (new URLSearchParams(location.search).get('draft') === '1') params.set('draft','1')
    history.replaceState(null, '', '?' + params + '#screens')
  }
  return () => {
    byId('screens').hidden = false
    byId('gallery-title').textContent = project.selectedOptions[0].text + ' screens'
    expanded = false
    render()
  }
}

if (byId('work')) {
  scrollEffects()
  setupContact()
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.querySelector('.close').onclick = () => dialog.close()
    dialog.onclick = event => {
      if (event.target === dialog) dialog.close()
    }
  }
  async function loadContent() {
    if (new URLSearchParams(location.search).get('draft') === '1') {
      const draft = sessionStorage.getItem('portfolio-draft')
      if (draft) {
        document.body.append(link('editor.html','Draft · Back to editor','draft'))
        return validate(JSON.parse(draft))
      }
    }
    return readPortfolio()
  }
  loadContent().then(setupWork).catch(error => {
    byId('fallback').hidden = false
    console.error(error)
  })
}
