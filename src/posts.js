// Blog posts: one Markdown file each in src/blog/, named after the post's
// address (src/blog/homelab.md -> /blog/homelab). Each starts with a block of
// settings between --- lines:
//
//   title: The post's title
//   date: 2026-12-18     <- when it was first published
//   updated: 2026-12-20  <- optional, for a page that keeps growing
//   summary: One line for the list on /blog.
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
    draft: path.includes('/drafts/'),
    body: match ? raw.slice(match[0].length) : raw,
  }
}

// Most recently updated first.
export const posts = Object.entries(files)
  .map(([path, raw]) => parse(path, raw))
  .sort((a, b) => b.updated.localeCompare(a.updated))
