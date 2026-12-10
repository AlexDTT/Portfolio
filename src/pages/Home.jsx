import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Rocky from '../components/Rocky.jsx'
import EmailReveal from '../components/EmailReveal.jsx'
import Sprite from '../components/Sprite.jsx'
import { about, profile, writeups } from '../data.js'
import cvUrl from '../generated/cv/alexandre-teixeira-cv.pdf?url'
import onePageUrl from '../generated/cv/alexandre-teixeira-one-page-cv.pdf?url'
import extendedUrl from '../generated/cv/alexandre-teixeira-extended-cv.pdf?url'
import './Home.css'

// The Natas level I'm on right now, from the write-ups' "inProgress" list.
const stuckOn = writeups.find((s) => s.id === 'natas')?.inProgress?.[0]?.split('/').pop().replace('.md', '')

export default function Home() {
  const [booting, setBooting] = useState(true)

  useEffect(() => {
    const id = window.setTimeout(() => setBooting(false), 900)
    return () => window.clearTimeout(id)
  }, [])

  return (
    <section className="me">
      <h1 className={'me__name glitch' + (booting ? ' is-booting' : '')} data-text="Alex Teixeira">
        Alex Teixeira
      </h1>

      <div className="me__photo">
        {profile.photo ? (
          <img src={profile.photo} alt={profile.photoAlt} />
        ) : (
          <span className="me__insert">
            <Sprite name="player" px={5} title="Photo coming soon" />
            <span className="me__label">insert photo</span>
          </span>
        )}
      </div>

      <p className="me__motto">{profile.tagline}</p>
      <p>{about[0]}</p>
      {stuckOn && (
        <p>
          currently stuck on <Link to={`/writeups/natas#${stuckOn}`}>natas level {Number(stuckOn.replace('natas', ''))}</Link>
        </p>
      )}
      <p>off the clock: {profile.offTheClock}</p>
      <p>
        cv:{' '}
        <a href={cvUrl} download="Alexandre-Teixeira-CV.pdf">
          full
        </a>{' '}
        ·{' '}
        <a href={onePageUrl} download="Alexandre-Teixeira-CV-1-page.pdf">
          1 page
        </a>{' '}
        ·{' '}
        <a href={extendedUrl} download="Alexandre-Teixeira-CV-extended.pdf">
          extended
        </a>
      </p>
      <p className="me__links">
        <a href={profile.github} target="_blank" rel="noreferrer">
          github
        </a>{' '}
        ·{' '}
        <a href={profile.linkedin} target="_blank" rel="noreferrer">
          linkedin
        </a>{' '}
        · <EmailReveal />
      </p>

      <Rocky />
    </section>
  )
}
