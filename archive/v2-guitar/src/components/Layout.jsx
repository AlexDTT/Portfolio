import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import EmailReveal from './EmailReveal.jsx'
import FlagForm from './FlagForm.jsx'
import useKeyboardShortcuts from '../hooks/useKeyboardShortcuts.js'
import { profile } from '../data.js'
import cvUrl from '../generated/cv/alexandre-teixeira-cv.pdf?url'
import './Layout.css'

const pages = [
  { to: '/experience', label: 'experience' },
  { to: '/projects', label: 'projects' },
  { to: '/writeups', label: 'write-ups' },
  { to: '/blog', label: 'blog' },
]

export default function Layout() {
  useKeyboardShortcuts()
  const { pathname, hash } = useLocation()
  const base = import.meta.env.BASE_URL

  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null
    if (target) {
      target.scrollIntoView({ block: 'start' })
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])

  return (
    <div className="wrap">
      <header className="site-header">
        <Link className="site-logo" to="/" aria-label={`${profile.name}, home`}>
          Alex
        </Link>
        <nav aria-label="Pages">
          {pages.map((p) => (
            <NavLink key={p.to} to={p.to}>
              {p.label}
            </NavLink>
          ))}
          <a className="site-cv" href={cvUrl} download="Alexandre-Teixeira-CV.pdf">
            cv.pdf
          </a>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>

      <FlagForm />

      <footer className="site-footer">
        <p>
          © {new Date().getFullYear()} {profile.name} · <EmailReveal /> ·{' '}
          <a href={profile.github} target="_blank" rel="noreferrer">
            GitHub
          </a>{' '}
          ·{' '}
          <a href={profile.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </p>
        <p className="hint">
          no trackers · (read my <a href={`${base}.well-known/security.txt`}>security.txt</a> all
          the way through)
        </p>
      </footer>
    </div>
  )
}
