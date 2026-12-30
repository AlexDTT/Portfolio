import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import CodeBlock from '../components/CodeBlock.jsx'
import { Gallery } from '../components/Media.jsx'
import { profile } from '../data.js'
import { mediaUrl, posts } from '../posts.js'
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
// At the very bottom, the last heading in view (short last sections can never
// reach the top). A heading picked from the contents stays current until the
// reader scrolls on their own.
function useCurrentHeading(ids) {
  const [current, setCurrent] = useState(null)
  const picked = useRef(null)
  const key = ids.join(' ')
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      if (picked.current && performance.now() - picked.current.at < 800) return
      picked.current = null
      let found = null
      const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      for (const id of ids) {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        if (top === undefined) continue
        if (top <= 120 || (bottom && top < window.innerHeight)) found = id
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
  const pick = (id) => {
    picked.current = { id, at: performance.now() }
    setCurrent(id)
  }
  return [current, pick]
}

const heading = (Tag) =>
  function Heading({ node, children }) {
    return <Tag id={slug(textOf(node))}>{children}</Tag>
  }

// A video in a post: never plays on its own. Its cover is the image with the
// same name (elsewhere.mp4 -> elsewhere.webp).
function PostVideo({ src, label }) {
  return (
    <video
      className="post__video"
      src={mediaUrl(src)}
      poster={mediaUrl(src.replace(/\.mp4$/, '.webp'))}
      aria-label={label}
      controls
      playsInline
      preload="none"
    />
  )
}

const components = {
  // the post's title is the page's h1, so the Markdown's headings start at h2
  h1: heading('h2'),
  h2: heading('h2'),
  h3: heading('h3'),
  // a line of only images: screenshots side by side that open full screen.
  // An .mp4 written as an image is a video.
  p({ node, children }) {
    const parts = node.children.filter((c) => !(c.type === 'text' && !c.value.trim()))
    if (!parts.length || !parts.every((c) => c.tagName === 'img')) return <p>{children}</p>
    const files = parts.map((c) => c.properties)
    if (files[0].src.endsWith('.mp4')) return <PostVideo src={files[0].src} label={files[0].alt} />
    const images = files.map(({ src, alt }) => ({ src: mediaUrl(src), alt }))
    return <Gallery gallery={{ images, columns: images.length, ratio: 'auto' }} />
  },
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
  const navigate = useNavigate()
  const post = posts.find((p) => p.slug === postSlug)

  useEffect(() => {
    if (!post) return undefined
    const before = document.title
    document.title = `${post.title} · ${profile.name}`
    const meta = document.querySelector('meta[name="description"]')
    const descriptionBefore = meta?.content
    if (meta) meta.content = post.description
    return () => {
      document.title = before
      if (meta) meta.content = descriptionBefore
    }
  }, [post])

  // This page loads lazily, after Layout has looked for the #hash target, so
  // jump to it here on first render (a shared link to a section).
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const contents = post ? sections(post.body) : []
  const [current, pick] = useCurrentHeading(contents.flatMap((s) => [s.id, ...s.subs.map((sub) => sub.id)]))
  const currentSection = contents.find((s) => s.id === current || s.subs.some((sub) => sub.id === current))

  if (!post) return <Navigate to="/blog" replace />

  const row = (id, title, here, stage) => (
    <Link
      to={`#${id}`}
      aria-current={here ? 'location' : undefined}
      onClick={(e) => {
        // scroll even when the address already ends in this #id
        e.preventDefault()
        pick(id)
        document.getElementById(id)?.scrollIntoView({ block: 'start' })
        navigate(`#${id}`, { replace: true })
      }}
    >
      {stage && (
        <span className="toc__stage">
          <span className="toc__cursor" aria-hidden="true">
            ▶
          </span>
          {`${stage} `}
        </span>
      )}
      <span>{title}</span>
    </Link>
  )
  const list = (
    <ol className="toc">
      {contents.map((section, i) => {
        const here = section.id === currentSection?.id
        return (
          <li key={section.id} className={here && section.id === current ? 'is-here' : here ? 'is-in' : undefined}>
            {row(section.id, section.title, here, `${i + 1}`)}
            {here && section.subs.length > 0 && (
              <ol className="toc__subs">
                {section.subs.map((sub, j) => (
                  <li key={sub.id} className={sub.id === current ? 'is-here' : undefined}>
                    {row(sub.id, sub.title, sub.id === current, `${i + 1}.${j + 1}`)}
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
      {contents.length > 2 && (
        <nav className="post__contents post__contents--side" aria-label="On this page">
          <p className="page-head__label">stages</p>
          {list}
          {current && backToTop}
        </nav>
      )}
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
            <summary>stages on this page</summary>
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

    </div>
  )
}
