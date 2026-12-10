import { useCallback, useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { Lightbox } from '../components/Media.jsx'
import { OWASP, levelId, levelLabel, levelTag, writeups } from '../data.js'
import './WriteupSeries.css'

const documents = import.meta.glob('/src/writeups/**/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
})
const images = import.meta.glob('/src/writeups/**/*.{png,jpg,jpeg,webp,gif,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
})

const isExternal = (url) => /^([a-z]+:|\/\/)/i.test(url)

// Resolves a path written in a Markdown file against that file's own location.
const resolvePath = (url, documentPath) =>
  decodeURI(new URL(url, `http://local${documentPath}`).pathname)

const documentFor = (series, file) => documents[`/src/writeups/${series.id}/${file}`]

// The level's own "# Title" line.
const levelTitle = (series, file) =>
  documentFor(series, file)?.match(/^#\s+(.+)$/m)?.[1] ?? levelId(file)

function WriteupImage({ src, alt = '' }) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const step = useCallback(() => {}, [])

  return (
    <>
      <button type="button" className="level__image" onClick={() => setOpen(true)}>
        <img src={src} alt={alt} loading="lazy" />
      </button>
      {alt && <span className="level__caption">{alt}</span>}
      {open && <Lightbox images={[{ src, alt }]} index={0} onClose={close} onStep={step} />}
    </>
  )
}

function Level({ series, file }) {
  const documentPath = `/src/writeups/${series.id}/${file}`
  const tag = levelTag(series, file)
  const components = {
    h1: 'h2',
    h2: 'h3',
    a({ href, children }) {
      return (
        <a href={href} target="_blank" rel="noreferrer">
          {children}
        </a>
      )
    },
    img({ src = '', alt }) {
      const resolved = isExternal(src) ? src : images[resolvePath(src, documentPath)] || src
      return <WriteupImage src={resolved} alt={alt} />
    },
  }

  return (
    <article className="level" id={levelId(file)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {documents[documentPath]}
      </ReactMarkdown>
      {tag?.owasp && (
        <p className="level__owasp"><span className="tag">{tag.owasp}</span> 
          OWASP Top 10: {OWASP[tag.owasp]}
        </p>
      )}
    </article>
  )
}

export default function WriteupSeries() {
  const { seriesId } = useParams()
  const { hash } = useLocation()
  const series = writeups.find((entry) => entry.id === seriesId)

  // This page loads lazily, after Layout has already looked for the #hash
  // target, so jump to it here on first render (e.g. a shared level link).
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!series) return <Navigate to="/writeups" replace />

  return (
    <>
      <header className="page-head">
        <p className="muted">
          <Link to="/writeups">write-ups</Link> / {series.category}
        </p>
        <h1>{series.title}</h1>
        <p>{series.summary}</p>
        <p className="muted">
          {levelLabel(series)} ·{' '}
          <a href={series.repo} target="_blank" rel="noreferrer">
            repo&nbsp;↗
          </a>
        </p>
      </header>

      <div className="report">
        <details className="report__index">
          <summary>jump to a level</summary>
          <ol>
            {series.levels.map((file) => (
              <li key={file}>
                <Link to={`#${levelId(file)}`}>{levelTitle(series, file)}</Link>
              </li>
            ))}
          </ol>
        </details>

        <div className="report__body">
          {series.levels.map((file, i) => (
            <div key={file}>
              {i > 0 && <hr />}
              <Level series={series} file={file} />
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
