import PageHead from '../components/PageHead.jsx'
import { experience, education } from '../data.js'
import './Experience.css'

const when = (period) => period.replace(' - ', ' to ').replace('Present', 'now').toLowerCase()
const start = (period) => period.match(/\d{4}/)?.[0] ?? ''

// Each job is a level: the first one is LV 1, the current one the highest.
export default function Experience() {
  return (
    <>
      <PageHead sprite="key" label="world 1" title="Experience">
        where I've worked so far. each one is a level, newest first.
      </PageHead>

      <ol className="stages">
        {experience.map((job, i) => {
          const current = job.period.includes('Present')
          return (
            <li key={job.id} className={'stage' + (current ? ' is-current' : '')}>
              <div className="stage__lv" aria-label={`level ${experience.length - i}`}>
                <span className="stage__lv-label">LV</span>
                <span className="stage__lv-num">{experience.length - i}</span>
              </div>
              <div className="stage__body">
                <div className="stage__head">
                  <h2 className="stage__role">
                    {job.role} <span className="stage__org">@ {job.org}</span>
                  </h2>
                  <span className="stage__when">{current ? <span className="tag">now playing</span> : when(job.period)}</span>
                </div>
                {job.points?.length > 0 && (
                  <ul className="stage__points">
                    {job.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          )
        })}
      </ol>

      <section className="section">
        <h2>Training</h2>
        <ol className="list">
          {education.map((e) => (
            <li key={e.id}>
              <div className="list__row">
                <span className="list__date">{start(e.period)}</span>
                <span className="list__title">
                  {e.degree.replace(' | ', ', ')} <span className="list__at">@ {e.institution}</span>
                </span>
                <span className="list__meta">{e.highlight ? e.highlight.replace('GPA: ', '') : when(e.period)}</span>
              </div>
            </li>
          ))}
          <li>
            <div className="list__row">
              <span className="list__date">next</span>
              <span className="list__title">
                next level: MSc in Information Security <span className="list__at">@ FCUP</span>
              </span>
              <span className="list__meta">
                <span className="tag tag--dim">locked</span>
              </span>
            </div>
          </li>
        </ol>
      </section>
    </>
  )
}
