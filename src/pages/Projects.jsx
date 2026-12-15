import { Fragment, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Gallery, VideoPlayer } from '../components/Media.jsx'
import PageHead from '../components/PageHead.jsx'
import Sprite from '../components/Sprite.jsx'
import { projects, universityProjects } from '../data.js'
import './Projects.css'

const year = (period) => period.match(/\d{4}/g)?.at(-1) ?? ''

// Work and university projects in one list, newest first.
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
    kind: 'uni',
    where: p.course,
    lead: p.detail?.[0],
    paragraphs: (p.detail ?? []).slice(1),
  })),
].sort((a, b) => year(b.period) - year(a.period))

// The picture for a card: the first screenshot, or the video's thumbnail.
function cover(p) {
  const image = p.galleries?.[0]?.images?.[0]
  if (image) return { src: image.src, alt: image.alt }
  if (p.video) return { src: `https://i.ytimg.com/vi/${p.video.id}/hqdefault.jpg`, alt: `${p.title} walkthrough video` }
  return null
}

// No screenshots (often client code that can't be shown): a cover made from the
// project itself, in the same frame, so it weighs the same as the others.
function MadeCover({ project }) {
  return (
    <span className="made">
      <span className="made__top">
        <span className="tag">{project.kind === 'uni' ? 'university' : /research/i.test(project.where) ? 'research' : 'work'}</span>
        <Sprite name="cartridge" px={2} />
      </span>
      <span className="made__title">{project.title}</span>
      <span className="made__where">{project.where}</span>
      {project.stack?.length > 0 && (
        <span className="made__stack">
          {project.stack.slice(0, 4).map((tech) => (
            <span key={tech} className="tag tag--dim">
              {tech}
            </span>
          ))}
        </span>
      )}
    </span>
  )
}

function Links({ project }) {
  const links = [
    project.repo && { href: project.repo, label: 'code' },
    project.link && { href: project.link, label: project.linkLabel || 'visit' },
  ].filter(Boolean)
  if (links.length === 0) return null
  return (
    <p className="project__links">
      {links.map((link, i) => (
        <span key={link.href}>
          {i > 0 && ' · '}
          <a href={link.href} target="_blank" rel="noreferrer">
            {link.label} ↗
          </a>
        </span>
      ))}
    </p>
  )
}

// Everything about one project: who and when, text, bullet points, stack, links, video and screenshots.
function Details({ project }) {
  return (
    <>
      <p className="project__meta">
        {[project.where, project.team, project.period.replace(' - ', ' to ')].filter(Boolean).join(' · ')}
      </p>
      {project.lead && <p className="project__lead">{project.lead}</p>}
      {project.points?.length > 0 && (
        <ul className="project__points">
          {project.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      )}
      {project.paragraphs.map((para) => (
        <p key={para}>{para}</p>
      ))}
      {project.stack?.length > 0 && <p className="muted">{project.stack.join(' · ')}</p>}
      <Links project={project} />
      {project.video && <VideoPlayer id={project.video.id} title={project.video.title} />}
      {project.galleries?.map((gallery) => (
        <Gallery key={gallery.heading} gallery={gallery} />
      ))}
    </>
  )
}

// How many cards fit in one row right now (3, 2 or 1, set by the CSS).
function useColumns(ref) {
  const [columns, setColumns] = useState(3)
  useEffect(() => {
    const read = () => {
      if (!ref.current) return
      setColumns(getComputedStyle(ref.current).gridTemplateColumns.split(' ').length || 1)
    }
    read()
    window.addEventListener('resize', read)
    return () => window.removeEventListener('resize', read)
  }, [ref])
  return columns
}

export default function Projects() {
  const { hash } = useLocation()
  const grid = useRef(null)
  const columns = useColumns(grid)
  const fromHash = hash.slice(1)
  const [openId, setOpenId] = useState(all.some((p) => p.id === fromHash) ? fromHash : null)

  const openIndex = all.findIndex((p) => p.id === openId)
  // The panel goes after the last card in the open card's row.
  const panelAfter = openIndex < 0 ? -1 : Math.min(all.length - 1, Math.floor(openIndex / columns) * columns + columns - 1)
  const open = all[openIndex]

  const toggle = (id) => setOpenId((current) => (current === id ? null : id))

  return (
    <>
      <PageHead sprite="cartridge" label="world 2" title="Projects">
        things I've built for work, for clients and for university. pick a cartridge to load it.
      </PageHead>

      <div className="shots" ref={grid}>
        {all.map((p, i) => {
          const pic = cover(p)
          const isOpen = p.id === openId
          return (
            <Fragment key={p.id}>
              <button
                type="button"
                id={p.id}
                className={'shot' + (isOpen ? ' is-open' : '')}
                aria-expanded={isOpen}
                aria-controls="project-panel"
                onClick={() => toggle(p.id)}
              >
                <span className="shot__frame">
                  {pic ? <img src={pic.src} alt={pic.alt} loading="lazy" /> : <MadeCover project={p} />}
                  {p.video && <span className="shot__play">▶ video</span>}
                </span>
                <span className="shot__title">
                  <span className="glitch" data-text={p.title}>
                    {p.title}
                  </span>
                </span>
                <span className="shot__where" title={`${p.where} · ${year(p.period)}`}>
                  {p.where} · {year(p.period)}
                </span>
              </button>

              {i === panelAfter && open && (
                <section id="project-panel" className="panel" aria-label={open.title}>
                  <div className="panel__head">
                    <h2 className="panel__title">{open.title}</h2>
                    <button type="button" className="panel__close" onClick={() => setOpenId(null)}>
                      close ✕
                    </button>
                  </div>
                  <div className="panel__body">
                    <Details project={open} />
                  </div>
                </section>
              )}
            </Fragment>
          )
        })}
      </div>

    </>
  )
}
