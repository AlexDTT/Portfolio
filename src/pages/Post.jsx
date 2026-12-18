import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/400-italic.css'
import '@fontsource/ibm-plex-sans/600.css'
import { useEffect } from 'react'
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

// The "## " headings, for the contents list (skipping code blocks).
function sections(body) {
  let fenced = false
  return body.split('\n').flatMap((line) => {
    if (line.trimStart().startsWith('```')) fenced = !fenced
    const heading = !fenced && line.match(/^## (.+)$/)
    return heading ? [{ id: slug(heading[1]), title: heading[1].replace(/[`*]/g, '') }] : []
  })
}

// The first entry of a "## Log" list, shown near the top for returning readers.
function latestLogEntry(body) {
  const log = body.split(/^## Log\s*$/m)[1]
  return log?.match(/^- (.+)$/m)?.[1] ?? null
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

  if (!post) return <Navigate to="/blog" replace />

  const contents = sections(post.body)
  const latest = latestLogEntry(post.body)
  const list = (
    <ol>
      {contents.map((section) => (
        <li key={section.id}>
          <Link to={`#${section.id}`}>{section.title}</Link>
        </li>
      ))}
    </ol>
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
            {post.draft && ' · draft, only on localhost'}
          </p>
          <h1>{post.title}</h1>
          {post.summary && <p className="post__summary">{post.summary}</p>}
        </header>

        {latest && (
          <div className="post__latest">
            <span className="post__latest-label">latest</span>
            <ReactMarkdown components={{ p: 'span' }}>{latest}</ReactMarkdown>{' '}
            <Link to="#log">full log ↓</Link>
          </div>
        )}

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
        </nav>
      )}
    </div>
  )
}
