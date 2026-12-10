import { Link } from 'react-router-dom'
import PageHead from '../components/PageHead.jsx'
import { OWASP, levelId, levelLabel, levelNumbers, levelTag, writeups } from '../data.js'
import './Writeups.css'

const levelNumber = (file) => {
  const n = levelNumbers(file)
  return n.length > 1 ? `levels ${n[0]} to ${n.at(-1)}` : `level ${n[0]}`
}

export default function Writeups() {
  return (
    <>
      <PageHead sprite="bug" label="world 3" title="Write-ups">
        a bug log: what was wrong, how I found it and what I sent. passwords stay out.
      </PageHead>

      {writeups.map((series) => (
        <section key={series.id} className="series">
          {/* left: what the series is; stays in view while the levels scroll */}
          <div className="series__intro">
            <h2 className="series__title">
              <Link to={`/writeups/${series.id}`}>{series.title}</Link>
            </h2>
            <p className="series__meta">
              {series.category} · {levelLabel(series)} · {series.levels.length} entries
            </p>
            <p className="series__summary">{series.summary}</p>
            <p className="series__links">
              <Link to={`/writeups/${series.id}`}>read them all →</Link> ·{' '}
              <a href={series.repo} target="_blank" rel="noreferrer">
                repo&nbsp;↗
              </a>
            </p>
          </div>

          {/* right: one row per level */}
          <ol className="series__levels">
            {series.levels.map((file) => {
              const tag = levelTag(series, file)
              const pending = (series.inProgress ?? []).includes(file)
              return (
                <li key={file}>
                  <div>
                    <Link className="series__vuln" to={`/writeups/${series.id}#${levelId(file)}`}>
                      {tag?.vuln ?? levelId(file)}
                    </Link>
                    <span className="series__level">
                      {levelNumber(file)}
                      {pending && ' · still working on it'}
                    </span>
                  </div>
                  <span title={pending ? 'in progress' : OWASP[tag?.owasp]}>
                    {pending ? <span className="tag tag--dim">open</span> : <span className="tag">{tag?.owasp}</span>}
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
