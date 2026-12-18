// Blog posts: one Markdown file each in src/blog/, named after the post's
// address (src/blog/homelab.md -> /blog/homelab). Each starts with a block of
// settings between --- lines:
//
//   title: The post's title
//   date: 2026-12-18     <- when it was first published
//   updated: 2026-12-20  <- optional, for a page that keeps growing
//   summary: One line for the list on /blog.
//   sprite: server        <- optional pixel art for its card (from sprites.js)
//   tags: linux, docker   <- optional topics, shown on its card
//
// Drafts live in src/blog/drafts/. They show on localhost only: the live build
// leaves them out completely, so their text never reaches the published files.
// To publish one, move it up into src/blog/.
const published = import.meta.glob('/src/blog/*.md', { eager: true, query: '?raw', import: 'default' })
const drafts = import.meta.env.DEV
  ? import.meta.glob('/src/blog/drafts/*.md', { eager: true, query: '?raw', import: 'default' })
  : {}
const files = { ...published, ...drafts }

function parse(path, raw) {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n/)
  const settings = Object.fromEntries(
    (match?.[1] ?? '')
      .split('\n')
      .map((line) => line.match(/^(\w+):\s*(.*)$/))
      .filter(Boolean)
      .map(([, key, value]) => [key, value.trim()])
  )
  return {
    slug: path.split('/').pop().replace(/\.md$/, ''),
    title: settings.title ?? 'Untitled',
    date: settings.date ?? '',
    updated: settings.updated ?? settings.date ?? '',
    summary: settings.summary ?? '',
    sprite: settings.sprite ?? 'floppy',
    tags: (settings.tags ?? '').split(',').map((tag) => tag.trim()).filter(Boolean),
    draft: path.includes('/drafts/'),
    // a page with a dated "## Log" keeps growing
    ongoing: /^## Log\s*$/m.test(match ? raw.slice(match[0].length) : raw),
    body: match ? raw.slice(match[0].length) : raw,
  }
}

// About 200 words a minute, code included.
export const readingMinutes = (body) => Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 200))

// The first entry of a "## Log" list (for a page that keeps growing), as Markdown.
export function latestLogEntry(body) {
  const log = body.split(/^## Log\s*$/m)[1]
  return log?.match(/^- (.+)$/m)?.[1] ?? null
}

// Most recently updated first.
export const posts = Object.entries(files)
  .map(([path, raw]) => parse(path, raw))
  .sort((a, b) => b.updated.localeCompare(a.updated))
