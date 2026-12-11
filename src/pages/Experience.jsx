import PageHead from '../components/PageHead.jsx'
import { experience, education } from '../data.js'
import './Experience.css'

const when = (period) => period.replace(' - ', ' to ').replace('Present', 'now').toLowerCase()
const start = (period) => period.match(/\d{4}/)?.[0] ?? ''
// still going: ends 'Present' or at the end of a month that hasn't passed yet
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const ongoing = (period) => {
  const end = period.split(' - ')[1] ?? ''
  if (end === 'Present') return true
  const [month, year] = end.split(' ')
  return new Date(Number(year), MONTHS.indexOf(month) + 1, 1) > new Date()
}
// short names for the degree badges
const DEGREE = { 'B.S.': 'BSc', 'High School Diploma': 'HS' }

// Each job is a level: the first one is LV 1, the current one the highest.
export default function Experience() {
  return (
    <>
      <PageHead sprite="key" label="world 1" title="Experience">
        where I've worked and studied so far. each one is a level, newest first.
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

      <section className="section edu" aria-labelledby="education">
        <p className="page-head__label">world 1-2</p>
        <h2 id="education" className="edu__title">
          Education
        </h2>
        <p className="edu__intro">the main quest: where I learned how things work, so I can take them apart.</p>

        <ol className="stages">
          <li className="stage is-locked">
            <div className="stage__lv" aria-label="next: master's degree">
              <span className="stage__lv-label">next</span>
              <span className="stage__lv-num">MSc</span>
            </div>
            <div className="stage__body">
              <div className="stage__head">
                <h3 className="stage__role">
                  Information Security <span className="stage__org">@ Faculty of Sciences, University of Porto</span>
                </h3>
                <span className="stage__when">
                  <span className="tag tag--dim">locked</span>
                </span>
              </div>
              <p className="stage__note">the next level, straight after the bachelor's.</p>
            </div>
          </li>
          {education.map((e) => {
            const [type, field] = e.degree.split(' | ')
            const current = ongoing(e.period)
            return (
              <li key={e.id} className={'stage' + (current ? ' is-current' : '')}>
                <div className="stage__lv" aria-label={type}>
                  <span className="stage__lv-label">{start(e.period)}</span>
                  <span className="stage__lv-num">{DEGREE[type] ?? type}</span>
                </div>
                <div className="stage__body">
                  <div className="stage__head">
                    <h3 className="stage__role">
                      {field} <span className="stage__org">@ {e.institution}</span>
                    </h3>
                    <span className="stage__when">
                      {current ? <span className="tag">in progress</span> : when(e.period)}
                    </span>
                  </div>
                  <p className="stage__note">
                    {current ? `${when(e.period)} · ` : ''}
                    {e.location}
                    {e.highlight && (
                      <>
                        {' '}
                        · <span className="tag">final grade {e.highlight.replace('GPA: ', '')}</span>
                      </>
                    )}
                  </p>
                </div>
              </li>
            )
          })}
        </ol>
      </section>
    </>
  )
}
