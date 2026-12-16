const SESSION_KEY = 'jarir-panel-auth'

const PANEL_HASH = (import.meta.env.VITE_PANEL_HASH || '').trim().toLowerCase()

async function sha256(text) {
  const buf = new TextEncoder().encode(text)
  const hash = await crypto.subtle.digest('SHA-256', buf)
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function verifyPassword(input) {
  if (!PANEL_HASH || typeof input !== 'string' || typeof crypto?.subtle === 'undefined') {
    return false
  }
  const h = await sha256(input)
  return h === PANEL_HASH
}

export function isAuthed() {
  if (typeof sessionStorage === 'undefined') return false
  return sessionStorage.getItem(SESSION_KEY) === '1'
}

export function setAuthed() {
  sessionStorage.setItem(SESSION_KEY, '1')
}

export function clearAuth() {
  sessionStorage.removeItem(SESSION_KEY)
}
