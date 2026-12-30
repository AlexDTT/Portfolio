import content from './content.json'

// Edit content.json to update both the website and the generated Typst CVs.
// Keep stored paths independent of Vite; resolve public assets for the website here.
const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`

function withAssets(entry) {
  return {
    ...entry,
    ...(entry.logo && { logo: asset(entry.logo) }),
    ...(entry.cover && { cover: asset(entry.cover) }),
    ...(entry.galleries && {
      galleries: entry.galleries.map((gallery) => ({
        ...gallery,
        images: gallery.images.map((image) => ({ ...image, src: asset(image.src) })),
      })),
    }),
  }
}

// Level numbers a writeup file covers: "natas04.md" -> [4], "natas00-03.md" -> [0, 1, 2, 3].
export function levelNumbers(file) {
  const match = file.match(/(\d+)(?:-(\d+))?\.md$/)
  if (!match) return []
  const first = Number(match[1])
  const last = match[2] ? Number(match[2]) : first
  return Array.from({ length: last - first + 1 }, (_, i) => first + i)
}

const span = (numbers) => {
  if (numbers.length === 0) return ''
  const min = Math.min(...numbers)
  const max = Math.max(...numbers)
  return min === max ? `${min}` : `${min}–${max}`
}

// "levels 0–17 · 18 in progress", derived from the series' level files.
export function levelLabel(series) {
  const pending = series.inProgress ?? []
  const done = series.levels.filter((file) => !pending.includes(file)).flatMap(levelNumbers)
  const open = pending.flatMap(levelNumbers)
  const label = done.length === 1 ? `level ${span(done)}` : `levels ${span(done)}`
  return open.length ? `${label} · ${span(open)} in progress` : label
}

// OWASP Top 10 (2025 edition), used to tag writeup levels.
export const OWASP = {
  A01: 'Broken Access Control',
  A02: 'Security Misconfiguration',
  A03: 'Software Supply Chain Failures',
  A04: 'Cryptographic Failures',
  A05: 'Injection',
  A06: 'Insecure Design',
  A07: 'Authentication Failures',
  A08: 'Software or Data Integrity Failures',
  A09: 'Security Logging and Alerting Failures',
  A10: 'Mishandling of Exceptional Conditions',
}

// "levels/natas04.md" -> "natas04", used as the level's anchor.
export const levelId = (file) => file.split('/').pop().replace(/\.md$/, '')

export const levelTag = (series, file) => series.levelTags?.[file] ?? null

export const { about, currently, offClock, skills, writeups } = content
// The photo path in content.json is relative to public/, like the other media.
export const profile = { ...content.profile, photo: content.profile.photo ? asset(content.profile.photo) : null }
export const projects = content.projects.map(withAssets)
export const experience = content.experience.map(withAssets)
export const universityProjects = content.universityProjects.map(withAssets)
export const education = content.education.map(withAssets)
