// Prints dist/index.html with a blog post's own title and description.
// Usage: node scripts/post-page.mjs src/blog/homelab.md
import { readFileSync } from 'node:fs'

const settings = readFileSync(process.argv[2], 'utf8').match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? ''
const get = (key) => settings.match(new RegExp(`^${key}:\\s*(.*)$`, 'm'))?.[1].trim()
const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

let html = readFileSync('dist/index.html', 'utf8')
const title = get('title')
const description = get('description') ?? get('summary')
if (title) html = html.replace(/<title>(.*?)<\/title>/, (_, site) => `<title>${escape(title)} · ${site}</title>`)
if (description) {
  html = html.replace(/(<meta name="description" content=")[^"]*/, (_, start) => start + escape(description))
}
process.stdout.write(html)
