import { memo, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import PageHead from '../components/PageHead.jsx'
import Sprite from '../components/Sprite.jsx'
import { allProjects, art, cover, credits, year } from '../projects.js'
import './Projects.css'

const FILTERS = ['all', 'work', 'personal', 'university']
const NARROW = '(max-width: 760px)'

// What was selected last, so coming back from a project lands on it again.
const memory = { id: null, filter: 'all' }

function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW).matches)
  useEffect(() => {
    const query = window.matchMedia(NARROW)
    const update = () => setNarrow(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return narrow
}

// The screen: picture, what it is, who and when, stack and the way in.
const Preview = memo(function Preview({ project }) {
  const picture = cover(project)
  return (
    <>
      <div className="screen">
        {picture ? (
          <img src={picture} alt="" decoding="sync" />
        ) : (
          <div className="screen__art">
            <Sprite name={art(project)} px={10} />
          </div>
        )}
        <span className="screen__tag">{project.label}</span>
        {project.video && <span className="screen__tag screen__tag--video">▶ video</span>}
      </div>
      <h2 className="preview__title">{project.title}</h2>
      <p className="preview__summary">{project.summary}</p>
      <p className="preview__credits">{credits(project)}</p>
      <p className="preview__stack">
        {project.stack.map((tech) => (
          <span key={tech} className="tag tag--dim">
            {tech}
          </span>
        ))}
      </p>
      <Link className="preview__open" to={`/projects/${project.id}`}>
        open project →
      </Link>
    </>
  )
})

// A game select screen: the list on the left, the selected project's preview
// on the right. Pointing at a row (or moving to it with the arrow keys) selects
// it, clicking opens its page. On a phone the preview unfolds under the row.
export default function Projects() {
  const { hash } = useLocation()
  const narrow = useNarrow()
  const list = useRef(null)
  const hover = useRef(0)
  const linked = allProjects.find((p) => p.id === hash.slice(1)) // /projects#ninjix
  const [filter, setFilter] = useState(linked ? 'all' : memory.filter)
  const [selected, setSelected] = useState(linked?.id ?? memory.id ?? allProjects[0].id)
  const shown = allProjects.filter((p) => filter === 'all' || p.kind === filter)

  useEffect(() => {
    Object.assign(memory, { id: selected, filter })
  }, [selected, filter])

  useEffect(() => () => window.clearTimeout(hover.current), [])

  const select = (id) => {
    window.clearTimeout(hover.current)
    setSelected(id)
  }

  // Pointing selects at once, unless the mouse is heading right: then it may
  // only be crossing this row on its way to the preview, so wait until it stops.
  // (On mousemove, because mouseenter always reports a movement of 0.)
  const point = (e, id) => {
    if (narrow || id === selected) return
    window.clearTimeout(hover.current)
    if (e.movementX > Math.abs(e.movementY) * 0.5) hover.current = window.setTimeout(() => setSelected(id), 90)
    else setSelected(id)
  }

  const show = (kind) => {
    setFilter(kind)
    const first = allProjects.find((p) => kind === 'all' || p.kind === kind)
    const current = allProjects.find((p) => p.id === selected)
    if (!current || (kind !== 'all' && current.kind !== kind)) select(first.id)
  }

  const onClick = (e, id) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return // new tab
    if (narrow) {
      e.preventDefault()
      select(selected === id ? null : id)
    } else if (selected !== id) {
      // touch screens have no pointing: the first tap selects, the second opens
      e.preventDefault()
      select(id)
    }
  }

  const onKeyDown = (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const rows = [...list.current.querySelectorAll('.select__row')]
    rows[(rows.indexOf(document.activeElement) + step + rows.length) % rows.length].focus()
  }

  return (
    <>
      <PageHead sprite="cartridge" label="world 2" title="Projects">
        things I've built for work, for clients, for university and for myself. pick a cartridge to load it.
      </PageHead>

      <div className="select__filters" role="group" aria-label="Show">
        {FILTERS.map((kind) => (
          <button key={kind} type="button" aria-pressed={filter === kind} onClick={() => show(kind)}>
            {kind}
          </button>
        ))}
      </div>

      <div className="select">
        <ol className="select__list" ref={list} onKeyDown={onKeyDown}>
          {shown.map((p) => {
            const on = p.id === selected
            return (
              <li key={p.id}>
                <Link
                  className={'select__row' + (on ? ' is-on' : '')}
                  to={`/projects/${p.id}`}
                  aria-expanded={narrow ? on : undefined}
                  onClick={(e) => onClick(e, p.id)}
                  onFocus={(e) => !narrow && e.target.matches(':focus-visible') && select(p.id)}
                  onMouseMove={(e) => point(e, p.id)}
                  onMouseLeave={() => window.clearTimeout(hover.current)}
                >
                  <span className="select__cursor" aria-hidden="true">
                    ▶
                  </span>
                  <span className="select__title">{p.title}</span>
                  <span className="select__year">{year(p.period)}</span>
                </Link>
                {narrow && on && (
                  <div className="preview preview--inline">
                    <Preview project={p} />
                  </div>
                )}
              </li>
            )
          })}
        </ol>

        {!narrow && (
          // all of them on top of each other, so the page never changes height
          <div className="select__stage">
            {allProjects.map((p) => (
              <section key={p.id} className={'preview' + (p.id === selected ? ' is-on' : '')} aria-label={p.title}>
                <Preview project={p} />
              </section>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
