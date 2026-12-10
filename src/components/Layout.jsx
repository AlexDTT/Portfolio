import { Fragment, useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import Background from './Background.jsx'
import Sprite from './Sprite.jsx'
import useKeyboardShortcuts from '../hooks/useKeyboardShortcuts.js'
import { profile } from '../data.js'
import './Layout.css'

const pages = [
  { to: '/', label: 'me', end: true },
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
    // The home page is a narrow column; the list pages get more room.
    <>
      <Background />
      <div className={pathname === '/' ? 'wrap' : 'wrap wrap--wide'}>
        <header className="site-header">
          <Link className="site-logo" to="/" aria-label={`${profile.name}, home`}>
            <Sprite name="lock" px={2} />
          </Link>
          <nav className="site-nav" aria-label="Pages">
            {pages.map((p, i) => (
              <Fragment key={p.to}>
                {i > 0 && <span aria-hidden="true">·</span>}
                <NavLink to={p.to} end={p.end}>
                  {p.label}
                </NavLink>
              </Fragment>
            ))}
          </nav>
        </header>

        <main>
          <Outlet />
        </main>

        <footer className="site-footer">
          © {new Date().getFullYear()} {profile.name.toLowerCase()} · no trackers · found a bug? see my{' '}
          <a href={`${base}.well-known/security.txt`}>security.txt</a> ·{' '}
          <span className="site-footer__keys">keys: h x p w b</span>
        </footer>
      </div>
    </>
  )
}
