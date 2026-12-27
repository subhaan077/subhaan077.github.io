// The editor, public site and tests use the same rules.
export function validate(data) {
  function requireText(value, field) {
    if (typeof value !== 'string' || !value.trim()) throw Error('Missing ' + field)
  }
  function link(value) {
    if (!value) return
    requireText(value, 'URL')
    if (/^(?:\/\/|(?:www\.|github\.com\/))/i.test(value)) throw Error('Start external links with https://')
    const url = new URL(value, 'https://example.org/')
    if (url.protocol !== 'https:' || url.username || url.password || /[\\\s]/.test(value)) {
      throw Error('Use a public HTTPS link or relative file path without spaces: ' + value)
    }
  }
  if (!Array.isArray(data.projects) || !data.projects.length || !Array.isArray(data.skills) || !data.skills.length) {
    throw Error('Keep at least one project and one skill.')
  }
  const ids = new Set()
  for (const p of data.projects) {
    for (const key of ['title','category','description','stack','button','link','id']) requireText(p[key], 'project ' + key)
    if (!/^[a-z0-9-]+$/.test(p.id) || ids.has(p.id)) throw Error('Invalid or duplicate project ID: ' + p.id)
    ids.add(p.id)
    for (const key of ['image','secondImage','link','study','video','secondaryLink']) link(p[key])
    if (p.secondImage && !p.image) throw Error('Add a main image first.')
    if (!!p.secondary !== !!p.secondaryLink) throw Error('Add both the secondary label and its link.')
  }
  for (const s of data.skills) {
    requireText(s.title, 'skill title')
    requireText(s.tools, 'tools')
    link(s.link)
  }
  return data
}

export async function readPortfolio() {
  const response = await fetch('portfolio.json', { cache: 'no-cache' })
  if (!response.ok) throw Error('Could not load portfolio.json')
  return validate(await response.json())
}
