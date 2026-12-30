import { projects, universityProjects } from './data.js'

// Every project in one shape: work first, then personal (`kind` in content.json),
// then university, in the order they have in content.json.
export const allProjects = [
  ...projects.map((p) => ({
    ...p,
    kind: p.kind ?? 'work',
    label: p.kind ?? (/research/i.test(p.org) ? 'research' : 'work'),
    where: p.org,
    paragraphs: [p.detail].filter(Boolean),
  })),
  ...universityProjects.map((p) => ({
    ...p,
    kind: 'university',
    label: 'university',
    where: p.course,
    paragraphs: p.detail ?? [],
  })),
]

export const year = (period) => period.match(/\d{4}/g)?.at(-1) ?? ''

// "LCOM · 4-person team · Feb 2026 to Jun 2026"
export const credits = (p) => [p.where, p.team, p.period.replace(' - ', ' to ')].filter(Boolean).join(' · ')

// The preview's picture: its `cover`, the first screenshot, or the video's thumbnail.
export function cover(p) {
  if (p.cover) return p.cover
  const image = p.galleries?.[0]?.images?.[0]
  if (image) return image.src
  return p.video ? `https://i.ytimg.com/vi/${p.video.id}/hqdefault.jpg` : null
}

// No screenshots: some pixel art instead.
const ART = { 'ai-scout': 'football', novasupplier: 'parcel', cheetah: 'calendar', boavista: 'glove' }
export const art = (p) => ART[p.id] ?? 'cartridge'

// Links out: the code, a live site.
export const linksOf = (p) =>
  [p.repo && { href: p.repo, label: 'code' }, p.link && { href: p.link, label: p.linkLabel || 'visit' }].filter(Boolean)
