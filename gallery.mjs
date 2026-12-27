const store = {
  "home": "Storefront",
  "shop": "Browse pieces",
  "product": "Product details",
  "gift": "Gift box",
  "cart": "Cart",
  "custom": "Custom orders",
  "about": "Studio story",
  "signin": "Sign in",
  "signup": "Create an account",
  "contact": "Contact form"
}
const ledger = {
  "home": "Personal balance",
  "expense": "Add expense",
  "split": "Choose participants",
  "payments": "Who pays whom",
  "partial": "Partial payment",
  "history": "Expense history",
  "report": "Statement preview",
  "members": "Manage members",
  "month": "Carry forward",
  "groups": "Switch khata",
  "new": "New khata",
  "menu": "Navigation",
  "khata": "Khata settings",
  "settings": "General settings",
  "backup": "Backup and restore",
  "share": "Share by file",
  "first": "First launch",
  "roman": "Roman Urdu",
  "urdu": "Urdu · right to left"
}

export function screens(project, layout, theme) {
  if (project === 'khata') {
    return Object.entries(ledger)
      .filter(([key]) => theme === 'light' || !['first', 'roman', 'urdu'].includes(key))
      .map(([key, title]) => ({ title, file: `khata-${layout}-${theme}-${key}.jpg` }))
  }
  const items = Object.entries(store)
    .filter(([key]) => layout === 'phone' || key !== 'contact')
    .map(([key, title]) => ({ title, file: `craft-${layout}-${key}.jpg` }))
  items.push(layout === 'phone'
    ? { title: 'Purchase options', file: 'craft-phone-detail.jpg' }
    : { title: 'Studio catalog · earlier build', file: 'studio-catalog.jpg' })
  return items
}

export function wrapIndex(index, length) {
  return ((index % length) + length) % length
}
