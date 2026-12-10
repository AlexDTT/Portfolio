import { Fragment, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Gallery, VideoPlayer } from '../components/Media.jsx'
import PageHead from '../components/PageHead.jsx'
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

const withPictures = all.filter((p) => cover(p))
const without = all.filter((p) => !cover(p))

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

// Everything about one project: text, stack, links, video and screenshots.
function Details({ project }) {
  return (
    <>
      {project.lead && <p className="project__lead">{project.lead}</p>}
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
  const [openId, setOpenId] = useState(withPictures.some((p) => p.id === fromHash) ? fromHash : null)

  const openIndex = withPictures.findIndex((p) => p.id === openId)
  // The panel goes after the last card in the open card's row.
  const panelAfter = openIndex < 0 ? -1 : Math.min(withPictures.length - 1, Math.floor(openIndex / columns) * columns + columns - 1)
  const open = withPictures[openIndex]

  const toggle = (id) => setOpenId((current) => (current === id ? null : id))

  return (
    <>
      <PageHead sprite="cartridge" label="world 2" title="Projects">
        things I've built for work, for clients and for university. pick a cartridge to load it.
      </PageHead>

      <div className="shots" ref={grid}>
        {withPictures.map((p, i) => {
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
                  <img src={pic.src} alt={pic.alt} loading="lazy" />
                  {p.video && <span className="shot__play">▶ video</span>}
                </span>
                <span className="shot__title">
                  <span className="glitch" data-text={p.title}>
                    {p.title}
                  </span>
                </span>
                <span className="shot__where">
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

      <section className="section">
        <h2>More projects · no screenshots yet</h2>
        <ol className="list">
          {without.map((p) => (
            <li key={p.id} id={p.id} className="project">
              <details open={hash === `#${p.id}`}>
                <summary className="list__row">
                  <span className="list__date">{year(p.period)}</span>
                  <span className="list__title">
                    {p.title} <span className="list__at">· {p.where}</span>
                  </span>
                  <span className="list__meta">
                    <span className={'tag' + (p.kind === 'work' ? '' : ' tag--dim')}>{p.kind}</span>
                  </span>
                </summary>
                <div className="list__body project__body">
                  <Details project={p} />
                </div>
              </details>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
