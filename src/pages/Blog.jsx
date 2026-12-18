import { Link } from 'react-router-dom'
import PageHead from '../components/PageHead.jsx'
import { posts } from '../posts.js'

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
        <ol className="list">
          {posts.map((post) => (
            <li key={post.slug}>
              <div className="list__row">
                <span className="list__date">{post.updated.slice(0, 4)}</span>
                <span>
                  <Link className="list__title" to={`/blog/${post.slug}`}>
                    {post.title}
                  </Link>
                  <span className="list__at"> · {post.summary}</span>
                </span>
                <span className="list__meta">{post.draft && <span className="tag tag--dim">draft</span>}</span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}
