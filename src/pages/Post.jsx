import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import CodeBlock from '../components/CodeBlock.jsx'
import { profile } from '../data.js'
import { posts } from '../posts.js'
import './Post.css'

const when = (date) =>
  date ? new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : ''

// "Boss #1: the Wi-Fi" -> "boss-1-the-wi-fi", for the headings' anchors
const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[`*_]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
const textOf = (node) => (node.type === 'text' ? node.value : (node.children ?? []).map(textOf).join(''))

// The "## " headings for the contents list, each with its "### " sub-headings
// (skipping code blocks).
function sections(body) {
  let fenced = false
  const list = []
  for (const line of body.split('\n')) {
    if (line.trimStart().startsWith('```')) fenced = !fenced
    const heading = !fenced && line.match(/^(##|###) (.+)$/)
    if (!heading) continue
    const entry = { id: slug(heading[2]), title: heading[2].replace(/[`*]/g, ''), subs: [] }
    if (heading[1] === '##') list.push(entry)
    else list.at(-1)?.subs.push(entry)
  }
  return list
}

// The heading the reader is in: the last one that has scrolled past the top.
function useCurrentHeading(ids) {
  const [current, setCurrent] = useState(null)
  const key = ids.join(' ')
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      let found = null
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= 120) found = id
      }
      setCurrent(found)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return current
}

const heading = (Tag) =>
  function Heading({ node, children }) {
    return <Tag id={slug(textOf(node))}>{children}</Tag>
  }

const components = {
  // the post's title is the page's h1, so the Markdown's headings start at h2
  h1: heading('h2'),
  h2: heading('h2'),
  h3: heading('h3'),
  // fenced code blocks: an editor-style window with syntax colours
  pre({ children }) {
    const code = children?.props ?? {}
    const language = /language-(\S+)/.exec(code.className ?? '')?.[1]
    return <CodeBlock language={language} code={String(code.children ?? '')} />
  },
  a({ href, children }) {
    const outside = /^[a-z]+:/i.test(href ?? '')
    return outside ? (
      <a href={href} target="_blank" rel="noreferrer">
        {children}
      </a>
    ) : (
      <Link to={href}>{children}</Link>
    )
  },
}

// One post, from src/blog/<slug>.md: the text in a comfortable column, with a
// contents list beside it on wide screens (above it on narrow ones).
export default function Post() {
  const { slug: postSlug } = useParams()
  const { hash } = useLocation()
  const post = posts.find((p) => p.slug === postSlug)

  useEffect(() => {
    if (!post) return undefined
    const before = document.title
    document.title = `${post.title} · ${profile.name}`
    return () => {
      document.title = before
    }
  }, [post])

  // This page loads lazily, after Layout has looked for the #hash target, so
  // jump to it here on first render (a shared link to a section).
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const contents = post ? sections(post.body) : []
  const current = useCurrentHeading(contents.flatMap((s) => [s.id, ...s.subs.map((sub) => sub.id)]))
  const currentSection = contents.find((s) => s.id === current || s.subs.some((sub) => sub.id === current))

  if (!post) return <Navigate to="/blog" replace />

  const list = (
    <ol>
      {contents.map((section, i) => {
        const here = section.id === currentSection?.id
        return (
          <li key={section.id} className={here ? 'is-here' : undefined}>
            <Link to={`#${section.id}`} aria-current={here ? 'location' : undefined}>
              <span className="post__contents-num">{String(i + 1).padStart(2, '0')}</span>
              {section.title}
            </Link>
            {here && section.subs.length > 0 && (
              <ol className="post__contents-subs">
                {section.subs.map((sub) => (
                  <li key={sub.id} className={sub.id === current ? 'is-here' : undefined}>
                    <Link to={`#${sub.id}`}>{sub.title}</Link>
                  </li>
                ))}
              </ol>
            )}
          </li>
        )
      })}
    </ol>
  )
  const backToTop = (
    <button type="button" className="post__top" onClick={() => window.scrollTo(0, 0)}>
      ↑ back to top
    </button>
  )

  return (
    <div className="post-page">
      <article className="post">
        <p className="post__back">
          <Link to="/blog">← blog</Link>
        </p>
        <header className="post__head">
          <p className="page-head__label">
            {post.updated !== post.date ? `last updated ${when(post.updated)}` : when(post.date)}
            {post.ongoing && ' · ongoing'}
          </p>
          <h1>{post.title}</h1>
          {post.summary && <p className="post__summary">{post.summary}</p>}
        </header>


        {contents.length > 2 && (
          <details className="post__contents post__contents--inline">
            <summary>on this page</summary>
            {list}
          </details>
        )}

        <div className="post__body">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
            {post.body}
          </ReactMarkdown>
        </div>
        <p className="post__end">
          <Link to="/blog">← all posts</Link>
        </p>
      </article>

      {contents.length > 2 && (
        <nav className="post__contents post__contents--side" aria-label="On this page">
          <p className="page-head__label">on this page</p>
          {list}
          {current && backToTop}
        </nav>
      )}
    </div>
  )
}
