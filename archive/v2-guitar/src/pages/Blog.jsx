import { useEffect, useState } from 'react'
import './Blog.css'

const COOKIE_PATH = import.meta.env.BASE_URL

function readRole() {
  return document.cookie.match(/(?:^|;\s*)role=([^;]*)/)?.[1] ?? null
}

// The staff note is XOR-ed so it isn't sitting in the bundle as plain text.
// (Reading it out of the code still counts. That's the point of the level.)
const NOTE = [
  47, 53, 15, 15, 64, 24, 82, 6, 62, 7, 28, 20, 7, 21, 44, 26, 9, 71, 62, 16, 2, 80, 71, 15, 7, 19,
]
const decodeNote = () => String.fromCharCode(...NOTE.map((b, i) => b ^ 'natas'.charCodeAt(i % 5)))

function Drafts() {
  const [role, setRole] = useState(readRole)

  useEffect(() => {
    // Everyone starts as a guest. The server would never trust this cookie... right?
    if (!readRole()) {
      document.cookie = `role=guest; path=${COOKIE_PATH}; SameSite=Lax`
      setRole('guest')
    }
    // Pick up a cookie edited in DevTools without needing a reload.
    const id = window.setInterval(() => setRole(readRole()), 1000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <section className="section drafts">
      <h2>Drafts</h2>
      {role === 'admin' ? (
        <>
          <p>Welcome back. Note to self, rotate this before anyone sees it:</p>
          <p className="drafts__flag mono">{decodeNote()}</p>
        </>
      ) : (
        <p className="drafts__locked">
          <span className="mono">staff only.</span> You're reading as <strong>{role ?? 'nobody'}</strong>, so
          the drafts stay shut.
        </p>
      )}
    </section>
  )
}

export default function Blog() {
  return (
    <>
      <header className="page-head">
        <p className="eyebrow">The G string</p>
        <h1>Blog</h1>
        <p>Notes on the things I take apart: the homelab, gear, and whatever I end up breaking on purpose.</p>
      </header>

      <section className="section">
        <p className="blog__empty">Nothing published yet. The first posts are still being written.</p>
      </section>

      <Drafts />
    </>
  )
}
