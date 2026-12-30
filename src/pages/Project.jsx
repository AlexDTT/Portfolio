import { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Gallery, VideoPlayer } from '../components/Media.jsx'
import PageHead from '../components/PageHead.jsx'
import { profile } from '../data.js'
import { allProjects, credits, linksOf } from '../projects.js'
import './Project.css'

// One project: everything about it, at its own address.
export default function Project() {
  const { projectId } = useParams()
  const index = allProjects.findIndex((p) => p.id === projectId)
  const project = allProjects[index]

  useEffect(() => {
    if (!project) return undefined
    const before = document.title
    document.title = `${project.title} · ${profile.name}`
    return () => {
      document.title = before
    }
  }, [project])

  if (!project) return <Navigate to="/projects" replace />

  const previous = allProjects[index - 1]
  const next = allProjects[index + 1]
  const links = linksOf(project)

  return (
    <article className="project">
      <p className="project__back">
        <Link to={`/projects#${project.id}`}>← all projects</Link>
      </p>

      <PageHead key={project.id} sprite="cartridge" label={`world 2-${index + 1} · ${project.label}`} title={project.title}>
        {project.summary}
      </PageHead>

      <p className="project__credits">{credits(project)}</p>
      <p className="project__stack">
        {project.stack.map((tech) => (
          <span key={tech} className="tag tag--dim">
            {tech}
          </span>
        ))}
      </p>
      {(links.length > 0 || project.post) && (
        <p className="project__links">
          {links.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
              {link.label} ↗
            </a>
          ))}
          {project.post && <Link to={`/blog/${project.post}`}>the story behind it →</Link>}
        </p>
      )}

      <div className="project__text">
        {project.paragraphs.map((para) => (
          <p key={para}>{para}</p>
        ))}
        {project.points?.length > 0 && (
          <ul>
            {project.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        )}
      </div>

      {project.video && <VideoPlayer key={project.video.id} id={project.video.id} title={project.video.title} />}
      {project.galleries?.map((gallery) => (
        <Gallery key={gallery.heading} gallery={gallery} />
      ))}

      <nav className="project__nav" aria-label="Other projects">
        {previous ? <Link to={`/projects/${previous.id}`}>← {previous.title}</Link> : <span />}
        {next && <Link to={`/projects/${next.id}`}>{next.title} →</Link>}
      </nav>
    </article>
  )
}
