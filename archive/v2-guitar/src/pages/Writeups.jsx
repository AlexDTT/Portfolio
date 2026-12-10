import { Link } from 'react-router-dom'
import { OWASP, levelId, levelLabel, levelNumbers, levelTag, writeups } from '../data.js'
import './Writeups.css'

const levelNumber = (file) => {
  const n = levelNumbers(file)
  return n.length > 1 ? `Levels ${n[0]} to ${n.at(-1)}` : `Level ${n[0]}`
}

export default function Writeups() {
  return (
    <>
      <header className="page-head">
        <p className="eyebrow">The D string</p>
        <h1>Write-ups</h1>
        <p>Notes from the wargames and CTFs I'm working through: what was wrong, how I found it and what I sent. Passwords stay out.</p>
      </header>

      {writeups.map((series) => (
        <section key={series.id} className="section series">
          <div className="series__intro">
            <div className="series__head">
            <h2>
              <Link to={`/writeups/${series.id}`}>{series.title}</Link>
            </h2>
            <span className="sub">
              {series.category} · {levelLabel(series)} · {series.levels.length} entries
            </span>
            </div>
            <p className="series__summary">{series.summary}</p>
            <p>
              <Link to={`/writeups/${series.id}`}>Read them all →</Link> ·{' '}
              <a href={series.repo} target="_blank" rel="noreferrer">
                repository
              </a>
            </p>
          </div>

          <ol className="rows series__levels">
            {series.levels.map((file) => {
              const tag = levelTag(series, file)
              const pending = (series.inProgress ?? []).includes(file)
              const cookie = file.endsWith('natas05.md')
              return (
                <li key={file}>
                  <div>
                    <p className="row-title">
                      <Link to={`/writeups/${series.id}#${levelId(file)}`}>{tag?.vuln ?? levelId(file)}</Link>
                    </p>
                    <p className="row-sub">
                      {levelNumber(file)}
                      {pending && ' · still working on it'}
                      {cookie && <span className="hint"> (a page here makes the same mistake)</span>}
                    </p>
                  </div>
                  <span className="row-meta" title={OWASP[tag?.owasp]}>
                    {pending ? 'open' : tag?.owasp}
                  </span>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
    </>
  )
}
