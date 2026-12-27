import { readPortfolio, validate } from './content.mjs'
const el = id => document.getElementById(id)
const notice = text => { el('notice').textContent = text }
const fields = {
  projects: [
    ['title','Project name *'], ['category','Category *'], ['description','Description *'],
    ['stack','Technologies, separated by commas *'], ['button','Button label *'], ['link','Public project URL *'],
    ['image','Image URL or file path'], ['secondImage','Second phone image, if using a pair'],
    ['study','Case study URL'], ['video','Direct MP4 link'], ['secondary','Extra button label'], ['secondaryLink','Extra button URL']
  ],
  skills: [['title','Skill group *'], ['tools','Skills or technologies *'], ['link','Project link']]
}
let data
let previewTarget = '#work'
function saveDraft(key, item) {
  if (key === 'skills') previewTarget = '#skills'
  else previewTarget = item ? '&project=' + item.id + '#work' : '#work'
  el('manual').hidden = true
  try {
    sessionStorage.setItem('portfolio-draft', JSON.stringify(data))
    notice('Draft saved in this tab')
  } catch { notice('Tab storage disabled. Download a copy before leaving.') }
}
function action(parent, label, run, disabled=false) {
  const button = document.createElement('button')
  button.textContent = label
  button.disabled = disabled
  button.onclick = run
  parent.append(button)
}
function render(key, active) {
  const list = data[key]
  const group = el(key)
  group.replaceChildren()
  list.forEach((item,i) => {
    const row = document.createElement('details')
    row.open = active === item
    const heading = document.createElement('summary')
    const title = () => { heading.textContent = (i+1) + '. ' + (item.title || 'Untitled') }
    title()
    const body = document.createElement('div')
    body.className = 'fields'
    for (const [field,name] of fields[key]) {
      if (item.id === 'contrast' && ['image','secondImage'].includes(field)) continue
      const label = document.createElement('label')
      label.textContent = name
      const long = field === 'description'
      const input = document.createElement(long ? 'textarea' : 'input')
      input.required = name.endsWith('*')
      if (field === 'link') input.placeholder = 'https://…'
      if (field === 'image') input.placeholder = 'images/project.webp or https://…'
      if (field === 'stack') input.placeholder = 'React, JavaScript, CSS'
      if (long) { input.rows = 3; label.className = 'wide' }
      input.value = item[field] || ''
      input.oninput = () => {
        const value = input.value.trim()
        if (value) item[field] = value
        else delete item[field]
        title()
        saveDraft(key,item)
      }
      label.append(input)
      body.append(label)
    }
    const tools = document.createElement('div')
    tools.className = 'tools wide'
    function move(delta) {
      list.splice(i,1)
      list.splice(i+delta,0,item)
      saveDraft(key,item)
      render(key,item)
    }
    action(tools,'↑ Up',()=>move(-1),i===0)
    action(tools,'↓ Down',()=>move(1),i===list.length-1)
    action(tools,'Remove',()=>{
      if (!confirm('Remove ' + (item.title || 'this entry') + ' from the draft?')) return
      list.splice(i,1)
      saveDraft(key)
      render(key)
    },list.length===1)
    body.append(tools)
    row.append(heading,body)
    group.append(row)
    if (row.open) {
      row.scrollIntoView({block:'start'})
      body.querySelector('input').focus({preventScroll:true})
    }
  })
}
function add(key) {
  const item = key === 'projects' ? {id:'project-'+Date.now(),button:'View project'} : {}
  data[key].push(item)
  saveDraft(key,item)
  render(key,item)
}
function exportData(run) {
  const missing = document.querySelector('.fields :required:invalid')
  if (missing) {
    missing.closest('details').open = true
    missing.focus({preventScroll:true})
    missing.scrollIntoView({block:'center'})
    notice('Fill in ' + missing.closest('label').textContent.replace(' *', '') + ' first.')
    return
  }
  try { run(JSON.stringify(validate(data),null,2)+'\n') }
  catch (error) { notice(error.message) }
}
el('add-project').onclick = () => add('projects')
el('add-skill').onclick = () => add('skills')
el('copy-data').onclick = () => exportData(async text => {
  try {
    await navigator.clipboard.writeText(text)
    notice('Copied. Replace portfolio.json on GitHub to publish.')
  } catch {
    const manual = el('manual')
    manual.value = text
    manual.hidden = false
    manual.select()
    notice('Copy the selected JSON manually.')
  }
})
el('download').onclick = () => exportData(text => {
  const a = document.createElement('a')
  a.download = 'portfolio.json'
  a.href = URL.createObjectURL(new Blob([text], {type:'application/json'}))
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
})
el('preview-draft').onclick = () => exportData(text => {
  sessionStorage.setItem('portfolio-draft',text)
  location.assign('./?draft=1' + previewTarget)
})
el('reset').onclick = () => {
  if (!confirm('Discard local changes and load the published version?')) return
  try { sessionStorage.removeItem('portfolio-draft') } catch { /* No saved draft. */ }
  location.reload()
}
async function init() {
  let draft
  try { draft = JSON.parse(sessionStorage.getItem('portfolio-draft')) } catch {}
  data = draft || await readPortfolio()
  render('projects')
  render('skills')
  el('loading').hidden = true
  el('forms').hidden = false
  if (draft) notice('Editing your local draft')
}
init().catch(error => { el('loading').textContent = error.message })
