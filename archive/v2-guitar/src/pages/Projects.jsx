import { useLocation } from 'react-router-dom'
import { Gallery, VideoPlayer } from '../components/Media.jsx'
import { projects, universityProjects } from '../data.js'
import './Projects.css'

// Shown first, with a screenshot
const FEATURED = ['arc-gym', 'clutch', 'tanktussle']

const all = [
  ...projects.map((p) => ({
    ...p,
    kind: 'work',
    where: p.org,
    lead: p.summary,
    paragraphs: [p.detail].filter(Boolean),
  })),
  ...universityProjects.map((p) => ({
    ...p,
    kind: 'university',
    where: `${p.course} · ${p.team}`,
    lead: p.detail?.[0],
    paragraphs: (p.detail ?? []).slice(1),
  })),
]

const year = (period) => period.match(/\d{4}/g)?.at(-1) ?? ''

function Links({ project }) {
  const links = [
    project.repo && { href: project.repo, label: 'code on GitHub' },
    project.link && { href: project.link, label: project.linkLabel || `visit ${project.title}` },
  ].filter(Boolean)
  if (links.length === 0) return null
  return (
    <p className="project__links">
      {links.map((link) => (
        <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
          {link.label} →
        </a>
      ))}
    </p>
  )
}

export default function Projects() {
  const { hash } = useLocation()
  const featured = FEATURED.map((id) => all.find((p) => p.id === id)).filter(Boolean)

  return (
    <>
      <header className="page-head">
        <p className="eyebrow">The A string</p>
        <h1>Projects</h1>
        <p>Things I've built for work, for clients and for university. Open one for the details.</p>
      </header>

      <section className="featured">
        {featured.map((p) => (
          <a key={p.id} className="featured__item" href={`#${p.id}`}>
            <img src={p.galleries[0].images[0].src} alt={p.galleries[0].images[0].alt} loading="lazy" />
            <span className="featured__title">{p.title}</span>
            <span className="featured__sub">{p.security ?? p.lead}</span>
          </a>
        ))}
      </section>

      <section className="section projects">
        <div className="projects__head">
          <h2>Everything</h2>
          <p className="hint">(robots.txt asks search engines to skip a folder. you don't have to.)</p>
        </div>
        <ol className="rows">
          {all.map((p) => (
            <li key={p.id} id={p.id} className="project">
              <details open={hash === `#${p.id}`}>
                <summary>
                  <span className="project__summary">
                    <span className="row-title">{p.title}</span>
                    <span className="row-sub">{p.where}</span>
                  </span>
                  <span className="row-meta">
                    {p.kind} · {year(p.period)}
                  </span>
                </summary>
                <div className="project__body">
                  {p.lead && <p className="project__lead">{p.lead}</p>}
                  {p.paragraphs.map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                  {p.stack?.length > 0 && <p className="mono">Built with {p.stack.join(', ')}</p>}
                  <Links project={p} />
                  {p.video && <VideoPlayer id={p.video.id} title={p.video.title} />}
                  {p.galleries?.map((gallery) => (
                    <Gallery key={gallery.heading} gallery={gallery} />
                  ))}
                </div>
              </details>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
