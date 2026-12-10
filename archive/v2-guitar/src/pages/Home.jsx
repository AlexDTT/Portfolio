import { Link } from 'react-router-dom'
import EmailReveal from '../components/EmailReveal.jsx'
import Fretboard from '../components/Fretboard.jsx'
import { profile, about, currently, offClock } from '../data.js'
import cvUrl from '../generated/cv/alexandre-teixeira-cv.pdf?url'
import './Home.css'

export default function Home() {
  return (
    <>
      <section className="intro">
        <h1>Hi, I'm Alex</h1>
        <p className="sub intro__tagline">{profile.tagline}</p>
        {about.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p className="intro__actions">
          <Link className="btn" to="/writeups">
            Read the write-ups
          </Link>
          <a href={profile.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </p>
        <p className="hint">(if you view the source of this page, there's a note for you)</p>
      </section>

      <Fretboard />

      <section id="about" className="section about">
        <h2>About me</h2>
        <div className="about__grid">
          {offClock.map((item, i) => (
            <div key={item.title} className="about__item">
              <h3 className={i === 0 ? 'about__gothic' : undefined}>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          ))}
        </div>

        <h3 className="about__now-title">Right now</h3>
        <ul className="rows">
          {currently.map((line) => (
            <li key={line}>
              <p className="row-sub">{line}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="contact" className="section contact">
        <h2>Contact</h2>
        <p className="sub">The quickest way to reach me is email. The address below is ROT13, click it.</p>
        <ul className="rows">
          <li>
            <p className="row-title">Email</p>
            <span className="row-meta">
              <EmailReveal />
            </span>
          </li>
          <li>
            <p className="row-title">
              <a href={profile.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </p>
            <span className="row-meta">{profile.github.replace('https://', '')}</span>
          </li>
          <li>
            <p className="row-title">
              <a href={profile.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </p>
            <span className="row-meta">alexandre-teixeira</span>
          </li>
          <li>
            <p className="row-title">
              <a href={cvUrl} download="Alexandre-Teixeira-CV.pdf">
                CV
              </a>
            </p>
            <span className="row-meta">pdf, two pages</span>
          </li>
        </ul>
      </section>
    </>
  )
}
