import { experience, education } from '../data.js'
import './Experience.css'

export default function Experience() {
  return (
    <>
      <header className="page-head">
        <p className="eyebrow">The low E string</p>
        <h1>Experience</h1>
        <p>Where I've worked so far, and where I've studied.</p>
      </header>

      <section className="section experience">
        <ol className="rows">
          {experience.map((job) => (
            <li key={job.id} className="job">
              <div className="job__main">
                <p className="row-title">{job.role}</p>
                <p className="row-sub">
                  {job.org} · {job.location}
                </p>
                {job.points?.length > 0 && (
                  <ul className="job__points">
                    {job.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
              </div>
              <span className="row-meta">{job.period.replace(' - ', ' to ')}</span>
            </li>
          ))}
        </ol>
        <p className="hint experience__hint">(developers sometimes leave things in the console. so do I.)</p>
      </section>

      <section className="section">
        <h2>Education</h2>
        <ol className="rows">
          {education.map((e) => (
            <li key={e.id}>
              <div>
                <p className="row-title">{e.degree.replace(' | ', ', ')}</p>
                <p className="row-sub">
                  {e.institution} · {e.location}
                  {e.highlight && ` · ${e.highlight.replace('GPA: ', '')}`}
                </p>
              </div>
              <span className="row-meta">{e.period.replace(' - ', ' to ')}</span>
            </li>
          ))}
          <li>
            <div>
              <p className="row-title experience__next">Next: MSc in Information Security</p>
              <p className="row-sub">Faculty of Sciences, University of Porto (FCUP), if all goes to plan</p>
            </div>
          </li>
        </ol>
      </section>
    </>
  )
}
