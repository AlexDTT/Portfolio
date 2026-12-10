// The site's little CTF. Only SHA-256 hashes of the flags live in the code,
// so reading the bundle doesn't give them away.

export const FLAGS = [
  {
    id: 'source',
    title: 'Read the source',
    hint: 'The first thing I check on any page. The first Natas levels are all about this.',
    level: 'natas00-03',
    hash: '51098e7d88444f0e5e74cf520053e01e2dc18270ee22f9c5a4c72e96f0ae0843',
  },
  {
    id: 'robots',
    title: 'Please do not look here',
    hint: "There's a file that politely asks search engines to stay out of some paths. Asking politely isn't access control.",
    level: 'natas00-03',
    hash: '71ef8101bd173123ca28c2574362ba23ef752455b735988430d80540e85b5318',
  },
  {
    id: 'console',
    title: 'Talking to myself',
    hint: 'Developers leave notes in the browser console. Sometimes more than they should.',
    hash: '2201d8cbf065174de265facf9bf4e37cd19602c14ec07b845740222082eb9a13',
  },
  {
    id: 'staff',
    title: 'Staff only',
    hint: 'The blog has drafts only staff can read. How does it decide who is staff?',
    level: 'natas05',
    hash: '230e55ba344498d8eafbb775b8cf2f7c90dd39e30f029d3368268d7d01a8d125',
  },
  {
    id: 'contact',
    title: 'Responsible disclosure',
    hint: 'Every site should say how to report a security problem. Mine says a bit more than it needs to.',
    hash: '716a693c934c2f590850b024afa8473f4b9770184f6a8c78f4469b013461898f',
  },
]

const STORAGE_KEY = 'flags-found'
const CHANGED = 'flags-changed'

export function foundFlags() {
  try {
    const ids = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(ids) ? ids.filter((id) => FLAGS.some((f) => f.id === id)) : []
  } catch {
    return []
  }
}

function saveFound(ids) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // storage unavailable - progress lasts until the page is closed
  }
  window.dispatchEvent(new Event(CHANGED))
}

export function resetFlags() {
  saveFound([])
}

export function onFlagsChanged(listener) {
  window.addEventListener(CHANGED, listener)
  window.addEventListener('storage', listener)
  return () => {
    window.removeEventListener(CHANGED, listener)
    window.removeEventListener('storage', listener)
  }
}

async function sha256(text) {
  const bytes = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

// Returns the matching flag, or null. Remembers it when it's new.
export async function submitFlag(value) {
  const hash = await sha256(value.trim())
  const flag = FLAGS.find((f) => f.hash === hash)
  if (flag) {
    const found = foundFlags()
    if (!found.includes(flag.id)) saveFound([...found, flag.id])
  }
  return flag ?? null
}
