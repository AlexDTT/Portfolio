import { Link } from 'react-router-dom'
import PageHead from '../components/PageHead.jsx'
import Sprite from '../components/Sprite.jsx'
import { latestLogEntry, posts, readingMinutes } from '../posts.js'
import './Blog.css'

const day = (date) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

// "**18 Dec 2026:** first version of this page." -> its date and text, without Markdown
function parseEntry(entry) {
  const plain = (text) => text.replace(/\*\*|`/g, '')
  const match = entry.match(/^\*\*(.+?):\*\*\s*(.+)$/)
  return match ? { when: plain(match[1]), text: plain(match[2]) } : { when: null, text: plain(entry) }
}

// Save slots are numbered in the order they were first published.
const slots = new Map([...posts].sort((a, b) => a.date.localeCompare(b.date)).map((p, i) => [p.slug, i + 1]))

// Each post is a save slot: its art, what it is, how long it takes and, for a
// page that keeps growing, what changed last.
export default function Blog() {
  return (
    <>
      <PageHead sprite="floppy" label="world 4" title="Blog">
        notes on the things I take apart.
      </PageHead>

      {posts.length === 0 ? (
        <>
          <p>no save files found.</p>
          <p className="muted">nothing published yet. the first posts are still being written.</p>
        </>
      ) : (
        <>
          <p className="saves__count">
            {posts.length} save {posts.length === 1 ? 'file' : 'files'} found.
          </p>
          <ol className="saves">
            {posts.map((post) => {
              const latest = latestLogEntry(post.body)
              const entry = latest && parseEntry(latest)
              return (
                <li key={post.slug}>
                  <Link className="save" to={`/blog/${post.slug}`}>
                    <span className="save__art" aria-hidden="true">
                      <Sprite name={post.sprite} px={5} />
                    </span>
                    <span className="save__body">
                      <span className="save__slot">
                        save {String(slots.get(post.slug)).padStart(2, '0')}
                        {post.draft && <span className="tag tag--dim">draft</span>}
                      </span>
                      <span className="save__title">{post.title}</span>
                      <span className="save__summary">{post.summary}</span>
                      <span className="save__meta">
                        {post.updated !== post.date ? 'updated' : 'posted'} {day(post.updated)} ·{' '}
                        {readingMinutes(post.body)} min read
                      </span>
                      {post.tags.length > 0 && (
                        <span className="save__tags">
                          {post.tags.map((tag) => (
                            <span key={tag} className="tag tag--dim">
                              {tag}
                            </span>
                          ))}
                        </span>
                      )}
                      {entry && (
                        <span className="save__latest">
                          <span className="save__latest-label">latest</span>
                          {entry.when && <strong>{entry.when}:</strong>} {entry.text}
                        </span>
                      )}
                      <span className="save__load">load →</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ol>
        </>
      )}
    </>
  )
}
